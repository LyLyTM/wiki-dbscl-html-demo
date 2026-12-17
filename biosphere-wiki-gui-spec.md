# Biosphere Wiki ĐBSCL — Tài liệu tổng thể cho nhóm AI dev

> Bao gồm toàn bộ Biosphere Wiki ĐBSCL đã thảo luận: tầm nhìn, lộ trình, hai nhánh USE và Giám Sát/Phân tích siêu dữ liệu, role Viện Nghiên cứu, kiến trúc/stack, AI ba nhánh, pháp lý Việt Nam, đối tác, checklist quốc tế hóa, vướng mắc, quyết định đã chốt, trạng thái triển khai, đặc tả GUI chi tiết và phân công nhóm AI dev phụ Ly Ly.
> Ngày cập nhật: 17/12/2026 · Người lập: Ly Ly · Chủ thể vận hành giai đoạn 1: chủ thể vận hành được chỉ định · Trạng thái: tài liệu làm việc tổng hợp từ thảo luận và docs phân tích 01–24, chưa phải văn bản pháp lý hay chuẩn đã duyệt chính thức.

## Mục lục tổng thể

- Phần I — Tổng thể dự án: tầm nhìn, lộ trình ba giai đoạn, hai nhánh bắt buộc, role Viện Nghiên cứu, kiến trúc/stack và ADR, AI ba nhánh, pháp lý, đối tác, checklist quốc tế hóa, vướng mắc, quyết định đã chốt, trạng thái M0–M5.
- Phần II — Đặc tả GUI chi tiết: bản đồ page, naming, contract tương thích, chuẩn GUI.
- Phần III — Nhóm AI dev phụ Ly Ly cho toàn dự án: vai trò, quy trình, nghiệm thu.

---

# PHẦN I — TỔNG THỂ BIOSPHERE WIKI ĐBSCL

## I.1. Tầm nhìn, thương hiệu và nguyên tắc fork

- **Tên thương hiệu chốt:** Biosphere Wiki ĐBSCL — wiki côn trùng và thực vật Đồng bằng sông Cửu Long, hướng tới nền tảng tri thức đa dạng sinh học có kiểm chứng, dữ liệu mở có điều kiện và AI hỗ trợ nhận diện, tra cứu, duyệt nội dung.
- **Fork riêng, main mới:** fork `LyLyTM/Biosphere-Wiki-DBSCL` là hướng đi riêng của Ly Ly, phát triển trên main mới của fork, **không gộp PR vào main gốc** `wiki_insect_plant_SongCuuLong-A` (repo gốc). PR prototype #804 sang repo gốc đã đóng để chuyển hướng fork riêng.
- **Chủ thể vận hành giai đoạn 1:** chủ thể vận hành. Ly Ly tự chọn phương án kỹ thuật tốt nhất cho phần còn lại theo ủy quyền ngày 17/12/2026.
- **Nghiên cứu trước, coding sau:** quy trình bắt buộc là fork về nghiên cứu toàn bộ trước — thay đổi gì, vì sao, giữ gì, bắt buộc tuân theo gì — lập quy tắc chuẩn phân tích thiết kế hệ thống, đến khi không còn gì có thể thêm mới bắt đầu coding toàn hệ thống. Các lát M0 đầu tiên chỉ làm khi cổng phân tích tương ứng đạt.
- **Giữ nguyên từ hệ gốc:** chỉ xuất bản bản đã duyệt, duyệt bốn mắt, nguồn công khai bắt buộc, thuộc tính EAV, chuỗi cây trồng – sâu hại – thiên địch – bệnh, API cho Jetson, Darwin Core và định danh bền vững.
- **Không đăng dữ liệu nhạy cảm:** tọa độ loài nhạy cảm, thông tin cá nhân, mã bí mật và khóa API không bao giờ lên GitHub hay API công khai.

## I.2. Lộ trình ba giai đoạn

| Giai đoạn | Phạm vi | Trọng tâm | Tiêu chí chuyển giai đoạn |
|---|---|---|---|
| 1 | Hoàn thiện toàn ĐBSCL | Dữ liệu côn trùng/thực vật 13 tỉnh thành ĐBSCL, duyệt chuyên gia, AI nhận diện, hai nhánh USE + Giám Sát chạy thật, hồ sơ hợp tác | Đạt ngưỡng số hoàn thiện ĐBSCL, M0–M5 nghiệm thu, dữ liệu có provenance/giấy phép rõ, siêu dữ liệu chứng minh người dùng thật, điều khoản được luật sư rà soát |
| 2 | Mở quy mô toàn Việt Nam | Mở rộng vùng sinh thái, mạng trạm vùng, chuẩn quốc gia, dataset DOI, liên thông GBIF | Giai đoạn 1 vận hành ổn định, đội duyệt và hạ tầng chịu tải đa vùng, chuẩn dữ liệu/role mở rộng không phá vỡ ĐBSCL |
| 3 | Các quốc gia xung quanh, từng bản cập nhật | Đa ngôn ngữ, đa quốc gia, hợp tác quốc tế, chuẩn khu vực/quốc tế | Mỗi nước mở theo bản cập nhật riêng khi có đối tác, dữ liệu nền, pháp lý và đội duyệt địa phương; không mở ồ ạt |

Nguyên tắc chuyển giai đoạn: quyết định dựa trên bằng chứng siêu dữ liệu và nghiệm thu, không dựa trên cảm tính hay số trang đã dựng.

## I.3. Hai nhánh bắt buộc từ giai đoạn 1

Ngay từ giai đoạn 1, hệ thống gồm hai nhánh song song, không chờ giai đoạn sau mới bổ sung:

### I.3.1. Nhánh USE

Trải nghiệm người dùng cuối: tra cứu loài, bản đồ phân bố, nhận diện ảnh, hỏi đáp RAG có trích dẫn, đóng góp quan sát, duyệt nội dung, cộng đồng và học tập. Đây là mặt tiền của Biosphere Wiki ĐBSCL.

### I.3.2. Nhánh Giám Sát và Phân tích dữ liệu người dùng tạo siêu dữ liệu

Thu thập và phân tích dữ liệu vận hành ở mức tối đa trong ranh giới đồng ý và pháp lý, tạo thành **siêu dữ liệu** phục vụ cải tiến sản phẩm, chất lượng dữ liệu, AI và quyết định mở rộng. Sáu nhóm siêu dữ liệu:

| Nhóm | Nội dung | Chỉ số ví dụ |
|---|---|---|
| 1. Hành vi sử dụng | Lượt xem, tìm kiếm, lọc, thời gian ở trang, luồng thao tác | Truy vấn không kết quả, trang thoát cao, tính năng dùng nhiều |
| 2. Chất lượng dữ liệu | Provenance, giấy phép, độ đầy đủ trường, xung đột nguồn | Tỷ lệ bản ghi đủ nguồn, trường thiếu nhiều nhất |
| 3. Duyệt và chuyên gia | Hàng đợi, thời gian duyệt, tỷ lệ chấp nhận/trả lại, đồng thuận | SLA duyệt, cổ chai theo nhóm loài/vùng |
| 4. AI và mô hình | Nhánh AI được chọn, confidence, độ trễ, chi phí, phản hồi đúng/sai | Tỷ lệ YOLO tự tin, chi phí API theo tác vụ, lỗi theo loài |
| 5. Cộng đồng và đóng góp | Đóng góp theo vùng/trạm, uy tín, giữ chân người dùng | Đóng góp được duyệt, người đóng góp quay lại |
| 6. Hệ thống và an toàn | Lỗi, hiệu năng, audit, sự cố bảo mật, truy cập nhạy cảm | Tỷ lệ lỗi API, thời gian phản hồi, cảnh báo audit |

- **Luồng thu:** sự kiện từ USE và backend đi qua outbox/job queue, chuẩn hóa, ẩn danh/tổng hợp, lưu kho phân tích, hiển thị dashboard cho vai trò được phép.
- **Ranh giới riêng tư:** chỉ thu khi có cơ sở đồng ý hoặc căn cứ pháp lý, tối thiểu hóa dữ liệu cá nhân, ẩn danh và tổng hợp khi phân tích, phân quyền chặt, audit mọi truy cập siêu dữ liệu nhạy cảm. Siêu dữ liệu mạnh nhất khi người dùng tin hệ thống.

## I.4. Hệ thống role Viện Nghiên cứu làm trung tâm

Role không thiết kế đơn giản theo kiểu admin/user, mà theo mô hình **Viện Nghiên cứu làm trung tâm**, để sau này viện tiếp nhận và phát triển dự án lên chuẩn quốc gia/quốc tế.

- **Cơ cấu viện:** ban lãnh đạo, hội đồng khoa học, phòng nghiên cứu theo nhóm loài/vùng, phòng dữ liệu và siêu dữ liệu, phòng công nghệ và AI, ban duyệt và đạo đức dữ liệu, đào tạo cộng đồng, hợp tác quốc tế, kiểm toán độc lập.
- **Bốn nhóm role:** công chúng/cộng đồng; khoa học; dữ liệu/hệ thống/giám sát gồm cả role máy; đối tác địa phương/quốc gia/quốc tế.
- **Phân quyền RBAC + ABAC:** theo vai trò kết hợp thuộc tính vùng, nhóm loài, mức nhạy cảm tọa độ; ủy quyền có thời hạn, duyệt bốn mắt, khai báo xung đột lợi ích, audit log bất biến.
- **Hội đồng đạo đức dữ liệu** tách riêng khỏi ban duyệt nội dung.
- **Role máy AI:** AI chỉ đề xuất, không tự phê duyệt; mọi đề xuất ghi log kèm người chịu trách nhiệm.
- **Chứng nhận chuyên gia theo nhóm loài**, nhiệm kỳ và kế nhiệm cho lãnh đạo khoa học.
- **Ghi nhận đóng góp học thuật:** dataset DOI, trích dẫn, uy tín khoa học.
- **Mạng trạm vùng:** tỉnh, trường, viện là nút mạng; trung tâm giữ chuẩn.
- **Quỹ dữ liệu mở có điều kiện:** tầng công khai, tầng nghiên cứu đăng ký, tầng nhạy cảm cần hội đồng duyệt.
- **Bàn giao tương lai:** mã nguồn, dữ liệu, tài liệu, Darwin Core, dataset DOI, hợp tác GBIF/iNaturalist/trường/viện, ghi nhận đóng góp, kế nhiệm theo nhiệm kỳ.
- **Khoảng trống hiện tại:** role phẳng chưa có ABAC, Expert quá tải, Admin quá rộng, thiếu role đối tác và nhánh Giám Sát; nâng cấp qua ADR năm bước.

## I.5. Kiến trúc và stack đã chốt

| Lớp | Lựa chọn | Lý do |
|---|---|---|
| Backend | .NET 10, Clean Architecture | API, bảo mật, hiệu năng, hệ gốc đã có nền .NET |
| AI/dữ liệu | Python | RAG, khai phá dữ liệu, training, pipeline dữ liệu lớn |
| Worker hiệu năng | Rust | Tác vụ nặng, xử lý hàng đợi/media khi cần |
| Cơ sở dữ liệu | PostgreSQL + PostGIS + pgvector | Quan hệ, không gian, vector embedding trong một hệ |
| Frontend | Next.js + TypeScript + Tailwind + shadcn/ui | Đẹp, SEO trang loài render phía server, bảo mật cookie HttpOnly, CSP |
| Khai phá dữ liệu | Data mining + big data | Phân cụm, luật kết hợp, bất thường, mùa vụ, batch/streaming |

### ADR đã chốt

- **IdP/OIDC:** tái dùng One Login có điều kiện giai đoạn 1, có đường thoát Keycloak; không tự xây IdP.
- **Hàng đợi:** Postgres outbox + job queue giai đoạn 1, chưa đưa broker sớm.
- **Schema nguồn sự thật:** SQL versioned là chuẩn, EF chỉ ánh xạ; không chạy song song hai nguồn migration.
- **Vector:** một cột vector chuẩn cho mỗi miền, bỏ song song hai cột embedding chưa quyết.
- **Role tối thiểu:** 12 role viện tối thiểu kèm ABAC.
- **OpenAPI P0** và làm mờ tọa độ kèm test âm bắt buộc.
- **Ma trận giấy phép:** bốn quyền riêng hiển thị/xuất bản/huấn luyện/thương mại; provenance chưa rõ thì chặn xuất bản, huấn luyện và xuất dữ liệu.
- **Strangler-fig:** thay từng lát có rollback, không viết lại toàn bộ một lần.
- **CI đa stack:** .NET + Next.js + Python, ngân sách hiệu năng P0.

## I.6. AI ba nhánh

1. **Mô hình local YOLO — ưu tiên trước:** chạy trên **Jetson Orin Nano 8GB có sẵn**. Cấu hình và training lại sau khi các phần khác xong và có thêm dữ liệu. Training dùng **Kaggle và Colab 200 CU/tháng**, chia tập chống rò rỉ theo vườn/lô/ngày, gold set theo nhóm loài, model card, đo trên Jetson thật. Mặc định mô hình nano/small, ONNX sang TensorRT FP16, INT8 chỉ khi hiệu chuẩn đạt, batch 1 tương tác, hàng đợi có lease/retry/DLQ, giám sát RAM/nhiệt/throttling.
2. **API vision ngoài:** khi YOLO không nhận diện được hoặc confidence thấp, gọi API vision như Gemini, Meta.
3. **LLM qua API:** hỏi đáp RAG có trích dẫn, tóm tắt, hỗ trợ biên tập/duyệt.

- **Router** chọn nhánh theo confidence, chi phí, độ trễ, riêng tư; fallback khi lỗi/hết quota; ghi log mô hình/phiên bản/kết quả vào siêu dữ liệu.
- **Ranh giới riêng tư:** không gửi tọa độ gốc, EXIF, danh tính người dùng ra API ngoài.
- **Ngân sách:** trần **1 triệu đồng/tháng** giai đoạn học phần/bài tập lớn, chưa phải production; trần phụ theo tác vụ/ngày, cảnh báo 50/80/95%, cache theo hash ảnh, chạm trần thì fallback local/thủ công.

## I.7. Pháp lý Việt Nam

Dự thảo điều khoản đã soạn, **cần luật sư rà soát trước vận hành chính thức**, không coi là tư vấn pháp lý cuối cùng:

- Khung đối chiếu: bảo vệ dữ liệu cá nhân, an ninh mạng, thông tin trực tuyến, giao dịch điện tử, dữ liệu, sở hữu trí tuệ, đa dạng sinh học, trẻ em trên môi trường mạng.
- Điều khoản sử dụng, chính sách riêng tư và đồng ý, giấy phép đóng góp/ảnh, quy tắc cộng đồng và kiểm duyệt.
- Tọa độ loài nhạy cảm: tiêu chí pháp lý/IUCN/khai thác/sinh cảnh hẹp, ba tầng công khai, test âm trên API, bản đồ cluster, RAG, khai phá dữ liệu, EXIF, cache và log.
- Gửi dữ liệu sang API AI ngoài: tối thiểu hóa, không tọa độ gốc/EXIF/danh tính, thông báo người dùng.
- Vi phạm, khiếu nại, gỡ nội dung, tranh chấp bản quyền, giới hạn trách nhiệm, thay đổi điều khoản, luật áp dụng Việt Nam.
- Checklist tuân thủ kỹ thuật và danh mục việc luật sư chốt trước mở đăng ký công khai.

## I.8. Đối tác

- **Chỉ liên hệ sau khi dự án giai đoạn 1 chạy thật:** hoàn thiện ĐBSCL vận hành thật, dữ liệu/duyệt có bằng chứng, siêu dữ liệu chứng minh người dùng thật, rồi mới gửi hồ sơ hợp tác. Có dự án rồi mới đạt được hợp tác.
- Đối tượng: viện nghiên cứu, trường đại học, bộ/ngành, sở địa phương, tổ chức quốc tế như GBIF, iNaturalist, IUCN, WWF, FAO.
- Gói đã chuẩn bị, **chưa gửi**: danh mục đối tác ba đợt ưu tiên, hồ sơ dự án một trang, mẫu email tiếng Việt/Anh, biến thể dữ liệu mở, checklist trước gửi, nhật ký liên hệ. Chỉ dùng kênh công khai cấp tổ chức, không bịa email cá nhân.
- Điều kiện gửi: giai đoạn 1 chạy thật, mục bắt buộc đạt kèm bằng chứng, pháp lý được luật sư rà soát, hồ sơ dùng số thật, chủ thể vận hành duyệt danh sách người nhận.

## I.9. Checklist quốc tế hóa chín bảng

1. Dữ liệu/chuẩn: Darwin Core, GBIF IPT, dataset DOI, giấy phép, provenance, chất lượng.
2. Kiến trúc/mã: Clean Architecture, OpenAPI, kiểm thử, CI/CD, OWASP, WCAG, hiệu năng.
3. AI/khai phá: YOLO local, API vision ngoài, LLM RAG, đánh giá mô hình, thiên lệch, log mô hình.
4. Hai nhánh USE + Giám Sát: sự kiện siêu dữ liệu, chỉ số, riêng tư, đồng ý.
5. Role viện, duyệt, đạo đức dữ liệu, tọa độ nhạy cảm.
6. Pháp lý Việt Nam/quốc tế: dữ liệu cá nhân, chuyển dữ liệu xuyên biên giới, sở hữu trí tuệ, điều khoản.
7. Vận hành: observability, backup/restore, ứng phó sự cố, SLA.
8. Quốc tế hóa: đa ngôn ngữ, múi giờ, đơn vị, tên khoa học, mở rộng nước lân cận.
9. Hợp tác: hồ sơ giai đoạn 1, viện/bộ/tổ chức quốc tế, tiêu chí sẵn sàng.

Mỗi mục có chuẩn tham chiếu, trạng thái, bằng chứng nghiệm thu và giai đoạn áp dụng trong doc 16.

## I.10. Vướng mắc, điểm hỏng và tách nhỏ

- **Vướng mắc lớn nhất:** chưa kiểm kê DB thật đầy đủ, giấy phép/provenance chưa đóng, cổ chai duyệt chuyên gia, một máy/một Postgres/một người giữ tri thức là điểm hỏng đơn, AI ba nhánh cần ngưỡng chất lượng/quota, hạ tầng YOLO local cần chốt vận hành.
- **Điểm hỏng khi mở rộng:** ĐBSCL sang toàn quốc sang nước lân cận — dữ liệu, duyệt, pháp lý, ngôn ngữ, hạ tầng đều nhân theo vùng.
- **Tách nhỏ M0 thành 10 mục** có đầu vào/đầu ra/nghiệm thu/phụ thuộc; đội duyệt tối thiểu 2 chuyên gia côn trùng + 2 thực vật + biên tập + steward/auditor, làn nhanh 3 ngày làm việc, làn sâu 7 ngày, khiếu nại tọa độ nhạy cảm 24 giờ.
- **Quyết định đã chốt 17/12/2026:** Ly Ly tự chọn phương án tốt nhất, chủ thể vận hành được chỉ định, Jetson Orin Nano 8GB, ngân sách API 1 triệu đồng/tháng, training Kaggle/Colab 200 CU/tháng, ADR mặc định thành chính thức, kiểm kê DB chỉ đọc không sửa DB gốc.
- **Còn cần người chốt:** giấy phép mã fork đề xuất MIT, mở dataset GBIF/Hugging Face ở M5, luật sư rà soát điều khoản.

## I.11. Trạng thái triển khai tới 17/12/2026

- **Phân tích:** docs 01–24 trong fork, gồm lộ trình, role, ADR, kế hoạch giai đoạn 1, AI ba nhánh, pháp lý, đối tác, checklist, vướng mắc, quyết định, kiểm kê, giấy phép, tọa độ nhạy cảm, duyệt chuyên gia, ngưỡng nghiệm thu.
- **Kiểm kê DB M0 chỉ đọc:** PostgreSQL 16.16, PostGIS 3.7.0, DB khoảng 203,8 MB; public 86 bảng/view, kg 12, kanban 2; Taxon 4.157, Species 1.310, Occurrence 9.001 chỉ 7 đã duyệt, Media 1.887. Occurrence/Species thiếu cột tầng nhạy cảm.
- **Lỗi IsPrimary đã truy vết và sửa ở fork:** truy vấn luôn sắp xếp theo cột không tồn tại trong schema thật; fork dò cột một lần, cache, dựng SQL theo cột hiện có, kèm 3 test C#.
- **Cổng tự động M0:** kiểm tra giấy phép/provenance và làm mờ tọa độ, 8 test đạt; khai phá dữ liệu 14 test đạt; frontend Next.js build 16 trang tĩnh đạt; CI đa stack đã thêm, cần xác nhận xanh trên GitHub.
- **HTML demo:** https://lylytm.github.io/wiki-dbscl-html-demo/ đã nâng cấp thương hiệu Biosphere Wiki ĐBSCL, 18 loài thật, ba chế độ xem lưới/danh sách/bản đồ, dark mode, responsive; PR HTML #1 chờ anh duyệt, không tự merge.
- **Kế hoạch M0–M5:** M0 nền móng, M1 đọc công khai + siêu dữ liệu tối thiểu, M2 đóng góp/duyệt, M3 AI, M4 khai phá dữ liệu lớn, M5 hoàn thiện ĐBSCL và diễn tập bàn giao viện. USE và Giám Sát song song từ M1.
- **M0 còn lại:** role inventory_ro, baseline schema 0001 + checksum từng bảng, audit giấy phép SPDX, cột tầng nhạy cảm, spike OIDC, outbox/DLQ, diễn tập backup/restore.
- **Server:** server 2 dự kiến giao Ly Ly toàn quyền làm server Biosphere Wiki ĐBSCL và dev; nền tảng Docker/.NET 10/Postgres+PostGIS triển khai qua Tailscale trước, giữ nguyên dữ liệu hiện có, không xóa gì khi chưa duyệt riêng.

---

# PHẦN II — ĐẶC TẢ GUI CHI TIẾT

## 0. Nguồn chứng cứ đã đọc

| Nguồn | Nội dung đã kiểm chứng |
|---|---|
| Repo gốc `wiki_insect_plant_SongCuuLong-A` (repo gốc), bản clone local `src/Kb.Web/` | 81 file `.cshtml` (Views), 50 file controller (kể cả partial), 45 file Models, `wwwroot/css` 39 file, `wwwroot/js` 34 file, `Program.cs` route mặc định `{controller=Home}/{action=Index}/{id?}` |
| `src/Kb.Domain/Constants/AuthConstants.cs` | 9 role chính thức: Guest, Viewer, Student, Dev, Chuyên Gia (Expert), Giảng Viên (Lecturer), Admin + 2 role máy Jetson/ApiDevice, System |
| Repo GUI HTML `WIKI-DBSCL_HTML` | `index.html` + 15 page trong `pages/`, `css/` 5 file, `js/` 3 file, `docs/PAGE-FUNCTION-ROLE-MAP.md`, `docs/KIEN-TRUC-THONG-TIN.md` |
| Demo tĩnh `wiki-dbscl-html-demo` (GitHub Pages) | Cùng cấu trúc 16 page HTML, thương hiệu Biosphere Wiki ĐBSCL |
| Prototype Next.js `wiki-clean-arch-prototype/frontend` | 3 route: `/`, `/kham-pha`, `/loai/[id]` |
| Trang live `https://wiki-dbscl.davucinst.me` | Rà soát nội dung 17/12/2026: trùng trang chủ `/` và `/Home/Explore`, facet mã thô, nhãn dính chữ, nhiều page hiện công khai nhưng cần đăng nhập. Page chỉ thấy trên live được ghi rõ "live". |

**Nguyên tắc ghi chép:** page nào có file view/controller thì ghi route suy từ quy ước MVC; page alias cộng đồng ghi theo action thật trong `AtlasCommunityAliasController.cs` và `AtlasCommunityPagesController.cs`. Không bịa page không tồn tại.

---

## 1. Bản đồ page GUI

### 1.1. Nhóm lõi tra cứu (công khai, khách xem được)

| Route | Page (view) | Hiển thị / chức năng | Role | Dữ liệu vào → ra |
|---|---|---|---|---|
| `/` · `/Home/Index` | Trang chủ (`Home/Index.cshtml`, 395 dòng) | Hero "Chín cửa sông. Một bản đồ sự sống.", tìm kiếm nhanh, loài nổi bật, thống kê, mùa vụ | Khách | Query tìm kiếm → gợi ý loài; số liệu tổng hợp |
| `/Home/Landing` | Landing (`Home/Landing.cshtml`) | Trang giới thiệu dài, kêu gọi tham gia | Khách | Tĩnh + số liệu |
| `/Home/Explore` (live) | Khám phá (trùng vai trang chủ — điểm rối đã ghi nhận) | Lưới tính năng, lối vào các cụm | Khách | Tĩnh |
| `/Species` | Khám phá loài (`Species/Index.cshtml`, 401 dòng) | Danh mục loài: facet nhóm/sinh cảnh/mùa/tỉnh, tìm kiếm, sắp xếp, card loài, phân trang | Khách (chỉ bản đã duyệt) | Filter query → danh sách card; giới hạn quét 500 loài trên live |
| `/Species/Details/{id}` | Hồ sơ loài (`Species/Details.cshtml`, 475 dòng — view lớn nhất) | Dossier: tên Việt/Latin, phân loại, hình thái EAV, sinh thái, thiên địch, phân bố, media, tài liệu, trạng thái duyệt | Khách xem bản đã duyệt; biên tập thấy thêm nút sửa | id loài → hồ sơ đầy đủ; chỉ xuất bản bản đã duyệt, nguồn công khai bắt buộc |
| `/Species/Compare` | So sánh hai loài (`Species/Compare.cshtml`) | Chọn 2 loài, bảng đối chiếu đặc điểm; gợi ý qua `CompareSuggest` | Khách | 2 id → bảng so sánh |
| `/Species/Discover/*` | Khám phá theo nhóm/mùa/Sách Đỏ (`Species/Discover.cshtml`, actions Groups/GroupDetail/Seasons/RedList) | Trang chuyên đề theo nhóm sinh vật, mùa, loài nguy cấp | Khách | Slug nhóm/mùa → danh sách loài |
| `/Taxonomy` | Cây phân loại (`Taxonomy/Index.cshtml` + `_Mindmap`) | Cây Giới→Loài, mindmap tương tác, tìm tên, breadcrumb; API con Children/Search/FlatList/Names | Khách xem; ghi tên đồng nghĩa/thường gọi cần quyền ghi | Node cha → cây con; tên → kết quả khớp |
| `/Map` | Bản đồ phân bố (`Map/Index.cshtml`) | Bản đồ ĐBSCL, điểm ghi nhận, lớp tỉnh/mùa | Khách | Filter → điểm/heatmap; tọa độ loài nhạy cảm phải làm mờ |
| `/Herbarium` · `/Herbarium/Details/{id}` | Mẫu vật herbarium | Trình xem mẫu vật, chi tiết mẫu, ảnh, nơi lưu trữ | Khách | id mẫu → chi tiết |
| `/Genealogy` | Cây gia phả tương tác | Đồ thị quan hệ phân loại/gia phả, API Tree/Graph | Khách | Node → đồ thị |
| `/Documents` | Kho tài liệu | Danh sách tài liệu, DOI, trích dẫn | Khách xem bản đã duyệt | Filter → bảng tài liệu |
| `/Editorial` · `/Editorial/Details/{id}` | Tạp chí Mekong | Danh sách bài, đọc bài chi tiết | Khách | id bài → nội dung |
| `/News` | Tin tức | Bài đăng và loài mới cập nhật | Khách | Danh sách tin |
| `/Directory` | Thư mục trang | Mục lục toàn bộ page theo cụm, lọc theo quyền truy cập | Khách | Từ khóa → danh sách page |
| `/Themes` (route `giao-dien`) | Thư viện giao diện Atlas | 28 theme (14 sáng, 14 tối, 4 nhóm accessibility), xem trước, chọn theme | Khách | Chọn theme → lưu lựa chọn, áp `data-atlas-theme` |
| `/Home/About` · `/About` | Giới thiệu | Mục đích, phạm vi ĐBSCL | Khách | Tĩnh |
| `/Home/Privacy` · `/Privacy` | Giới thiệu & quy chuẩn dữ liệu | Quy chuẩn dữ liệu, quyền riêng tư | Khách | Tĩnh |
| `/Home/Terms` · `/Terms` | Điều khoản sử dụng | Điều khoản | Khách | Tĩnh |
| `/Pwa/Offline` | Ngoại tuyến | Trang offline PWA, hướng dẫn hiện trường | Khách | Tĩnh, cache |

### 1.2. Nhóm AI và dữ liệu (công khai một phần)

| Route | Page | Hiển thị / chức năng | Role | Dữ liệu vào → ra |
|---|---|---|---|---|
| `/Ai/Recognize` | Nhận diện loài từ ảnh (`Ai/Recognize.cshtml`) | Tải ảnh, khung bounding box, top-N gợi ý + độ tin cậy | Khách dùng thử; ghi kho cần đóng góp + duyệt | Ảnh → gợi ý loài; không tự ghi kho |
| `/Chat` | Hỏi đáp wiki (RAG) | Bong bóng chat, trả lời có trích nguồn | Role được phép theo `RagChatConstants.AllowedRoles` (cần đăng nhập) | Câu hỏi tiếng Việt → câu trả lời + citation |
| `/Ai/DigitalTwin` | Bản sao số ĐBSCL | Mô hình số hệ sinh thái (trang mỏng 22 dòng) | Khách | Tĩnh/mô phỏng |
| `/Ai/ModelRegistry` | Sổ đăng ký mô hình | Danh sách model version | Khách | Bảng model |
| `/Ai/TrainingQueue` | Hàng đợi huấn luyện | Trạng thái job training | Khách xem | Bảng hàng đợi |
| `/ApiPortal` (route `cong-api`) | Cổng API nhà nghiên cứu | Playground gọi API, ví dụ JS/Python/R, page size | Khách xem; key thật cần đăng ký | Tham số → JSON mẫu |
| `/Knowledge/ApiDocs` | Tài liệu API | Endpoint, tham số | Khách | Tĩnh |
| `/Knowledge/NotebookSdk` | Notebook & SDK | Hướng dẫn notebook/SDK | Khách | Tĩnh |
| `/Knowledge/Provenance` | Nguồn gốc dữ liệu | Chuỗi provenance, giấy phép | Khách | Tĩnh |
| `/Knowledge/DataQuality` | Chất lượng dữ liệu | Chỉ số chất lượng, độ đầy đủ | Khách | Số liệu |
| `/Dataset` (route `du-lieu`) | Trình tạo bộ dữ liệu | Chọn tiêu chí, xem manifest, tải dataset chỉ ảnh đã duyệt | Khách xem; tải theo role | Tiêu chí → manifest/gói tải |

### 1.3. Nhóm tài khoản và cá nhân (cần đăng nhập)

| Route | Page | Hiển thị / chức năng | Role | Dữ liệu vào → ra |
|---|---|---|---|---|
| `/Account/Login` | Đăng nhập (259 dòng) | Email/mật khẩu, OTP email/SĐT, Google/Facebook, One Login | Khách | Thông tin đăng nhập → phiên cookie |
| `/Account/Register` | Đăng ký | Tự đăng ký, mặc định Viewer | Khách | Hồ sơ → tài khoản chờ xác minh |
| `/Account/VerifyEmail` | Xác minh email OTP | Nhập OTP, gửi lại | Khách vừa đăng ký | OTP → kích hoạt |
| `/Account/ForgotPassword` · `/ResetPassword` | Quên/đặt lại mật khẩu | OTP + mật khẩu mới | Khách | OTP → đổi mật khẩu |
| `/Account/ChangePassword` | Đổi mật khẩu | Form đổi khi đã đăng nhập | HumanRoles | Mật khẩu cũ/mới |
| `/Account/Profile` | Hồ sơ cá nhân | Thông tin, role, đóng góp | HumanRoles | Hồ sơ người dùng |
| `/Account/AccessDenied` | 403 | Thông báo không có quyền | Mọi người | Tĩnh |
| `/Member/{id}` (`MemberProfile/Public`) | Hồ sơ công khai thành viên | Tên, thành tựu, đóng góp công khai | Khách nếu hồ sơ công khai | id → hồ sơ; không công khai → `NotPublic` |
| `/MemberProfile/Edit` | Sửa hồ sơ công khai | Bật/tắt công khai, giới thiệu | HumanRoles | Form → hồ sơ |
| `/Collections` | Bộ sưu tập & lịch sử xem | Loài đã lưu, watchlist, lịch sử | Khách xem khung; dữ liệu cá nhân cần đăng nhập | WatchlistAdd/Remove |
| `/Notifications` | Trung tâm thông báo | Danh sách, đếm chưa đọc, đánh dấu đã đọc | HumanRoles | MarkRead/MarkAllRead |
| `/Portal` | Cổng tổng quan | Lời chào theo tên, việc cần làm theo role | Khách thấy bản giới thiệu; đăng nhập thấy bàn làm việc | Role → danh sách tác vụ |
| `/Achievements` · `/Leaderboard` · `/Achievements/Profile` | Thành tựu, xếp hạng, hồ sơ thành tựu công khai | Huy hiệu, điểm, bảng xếp hạng, bật/tắt hiển thị | Công khai một phần; SetVisibility cần đăng nhập | Điểm/huy hiệu |
| `/Certificate` · `/Certificate/Verify` | Chứng nhận đóng góp, kiểm chứng | Cấp chứng nhận, tra mã kiểm chứng | Cấp: HumanRoles; kiểm chứng: khách | Mã → kết quả xác thực |
| `/Gratitude` | Tri ân cộng đồng | Lời cảm ơn, tổng hợp đóng góp | Khách | Số liệu cộng đồng |

### 1.4. Nhóm đóng góp và duyệt (quyền ghi / chuyên gia)

| Route | Page | Hiển thị / chức năng | Role | Dữ liệu vào → ra |
|---|---|---|---|---|
| `/Contribute/Create` | Đóng góp loài | Form đề xuất loài/ghi nhận | HumanRoles | Form → bản nháp chờ duyệt |
| `/Observations` · `/Create` · `/Details/{id}` | Quan sát hiện trường của tôi | Danh sách, gửi quan sát kèm ảnh/vị trí, chi tiết, xóa | HumanRoles | Ảnh + tọa độ + ghi chú → quan sát chờ duyệt |
| `/FieldNotebook` | Sổ tay thực địa | Ghi chép cá nhân, tạo/xóa | HumanRoles | Ghi chép |
| `/Species/Create` · `/Species/Edit/{id}` | Thêm/sửa loài (217 dòng + `_LifeStageForm` 144 dòng) | Form loài, đặc điểm EAV theo giai đoạn sống, gửi duyệt SubmitForReview, xóa | EditorRoles | Form → nháp/phiên bản chờ duyệt; không tự duyệt |
| `/Review` | Hàng đợi duyệt | Danh sách chờ duyệt, Approve/Reject kèm lý do | Chuyên Gia, Giảng Viên, Admin | Quyết định → trạng thái + AuditLog; duyệt 4 mắt, chống tự duyệt |
| `/Review/Observations` | Duyệt quan sát hiện trường | Duyệt/từ chối quan sát, ReviewObservation | Chuyên Gia, Giảng Viên, Admin | Quyết định duyệt |
| `/Admin/Dashboard` | Dashboard vận hành | Chỉ số hệ thống, hàng đợi, lỗi | Admin, Dev, System | Số liệu vận hành |
| `/Admin/RequestBan` | Yêu cầu khóa tài khoản | Xem xét, Revoke | Admin | Quyết định khóa |
| `/AuditLog` | Nhật ký kiểm tra | Tra cứu hành động, ai làm gì khi nào | Admin | Filter → log bất biến |

### 1.5. Nhóm cộng đồng, học tập và trang alias

| Route | Page | Hiển thị / chức năng | Role |
|---|---|---|---|
| `/Community` | Cộng đồng (`Community/Index` + partial `_CommunityNav/_CommunityPost/_CommunityAside`) | Bảng tin bài đăng, cột phụ | Khách xem |
| `/Learn` | Lộ trình học tập và quiz | Bài học, quiz nhận diện, Check đáp án | Khách |
| `/Game` | Luyện tập nhận diện loài | Trò chơi đoán loài từ ảnh, Check | Khách |
| Alias cộng đồng (`AtlasCommunityAliasController`, `AtlasCommunityPagesController`, view dùng chung `AtlasCommunityPages/Index.cshtml`) | Learn, Game, Achievements, Leaderboard, Members, Contribute, Review, Notifications, Login, Register, Settings, Theme, Contact, Missions, Classroom, Lesson, Forum, Events, Collection/CollectionDetails, Security, MyData, App | Trang đích thân thiện cho cụm cộng đồng; nhiều route là alias trỏ về page thật hoặc trang nội dung dùng chung một view với `AtlasCommunityPageViewModel` (Title động) | Khách (AllowAnonymous) — **điểm cần rà soát:** alias Review/Settings/MyData công khai về route nhưng nội dung thật phải tự khóa theo role |

### 1.6. Partial dùng chung (không phải page độc lập)

| Partial | Vai trò |
|---|---|
| `Shared/_Layout.cshtml` (462 dòng) | Khung chung: header nav, footer, nạp CSS/JS, theme, PWA, thông báo |
| `Shared/_AtlasBreadcrumb.cshtml` | Breadcrumb Atlas |
| `Shared/_AtlasArcEmptyState.cshtml` | Trạng thái rỗng |
| `Shared/_AtlasArcSkeleton.cshtml` | Skeleton loading |
| `Shared/_AtlasArcOverlays.cshtml` | Overlay/modal/toast |
| `Shared/_ValidationScriptsPartial.cshtml` | Script validate form |
| `Shared/Error.cshtml` | Trang lỗi hệ thống |
| `Species/_AtlasFeatureList.cshtml` | Danh sách đặc điểm loài |
| `Species/_LifeStageForm.cshtml` | Form đặc điểm theo giai đoạn sống |
| `Taxonomy/_Mindmap.cshtml` | Mindmap phân loại |
| `Community/_CommunityNav/_CommunityPost/_CommunityAside.cshtml` | Điều hướng, thẻ bài, cột phụ cộng đồng |

### 1.7. GUI HTML tĩnh (repo WIKI-DBSCL_HTML + demo Biosphere)

16 page, thương hiệu Biosphere Wiki ĐBSCL, nav 6 mục, dark mode, role demo chuyển ở góc dưới phải (chỉ xem trước hiển thị, không phải auth thật):

| File | Page | Chức năng chính |
|---|---|---|
| `index.html` | Trang chủ | Hero tìm kiếm + gợi ý nhanh, sinh cảnh, quy trình duyệt 3 bước, KPI, loài nổi bật |
| `pages/explore.html` | Khám phá loài | Lọc nhóm/sinh cảnh/mùa, sắp xếp, 3 view lưới/danh sách/bản đồ mô phỏng, đếm kết quả, trạng thái rỗng |
| `pages/species.html?id=` | Hồ sơ loài động | Breadcrumb, thẻ thông tin, tab Tổng quan/Hình thái/Sinh thái/Tài liệu, loài liên quan |
| `pages/taxonomy.html` | Phân loại | Cây phân loại |
| `pages/map.html` | Bản đồ phân bố | 13 tỉnh, pin, điểm nóng |
| `pages/identify.html` | Nhận diện ảnh | Dropzone, kết quả gợi ý, độ tin cậy |
| `pages/ask.html` | Hỏi đáp AI | Chat RAG có trích nguồn |
| `pages/data.html` | Dữ liệu mở | Dataset Darwin Core, bảng tải, provenance |
| `pages/contribute.html` | Đóng góp | Form ghi nhận, quy trình duyệt |
| `pages/community.html` | Cộng đồng | Xếp hạng, huy hiệu, sự kiện |
| `pages/learn.html` | Học tập | Bài học, thuật ngữ |
| `pages/news.html` | Tin tức | Tin mùa vụ, nghiên cứu |
| `pages/portal.html` | Portal quản trị | Bàn làm việc theo role demo |
| `pages/login.html` | Đăng nhập | Form đăng nhập demo |
| `pages/profile.html` | Hồ sơ cá nhân | Hồ sơ, đóng góp |
| `pages/atlas.html` | Sơ đồ Atlas | Sơ đồ 4 cụm: Tra cứu / AI & dữ liệu / Cộng đồng / Tài khoản |

### 1.8. Prototype Next.js (hướng Biosphere fork)

| Route | Page | Ghi chú |
|---|---|---|
| `/` | Trang chủ | Next.js 15 + React 19 + TypeScript + Tailwind 4, dark mode, SEO, CSP |
| `/kham-pha` | Khám phá | Lọc, lưới/danh sách, tìm kiếm |
| `/loai/[id]` | Hồ sơ loài | SSG 10 loài mẫu, slug tiếng Việt không dấu |

---

## 2. Cách ghi tên trong code GUI hiện có

### 2.1. Quy ước quan sát được (điểm nhất quán)

| Hạng mục | Quy ước thực tế | Ví dụ kèm đường dẫn |
|---|---|---|
| Controller | PascalCase + hậu tố `Controller`; partial tách theo mảng bằng dấu chấm | `SpeciesController.Edit.cs`, `AccountController.Otp.cs`, `CollectionsController.Watchlist.cs` trong `src/Kb.Web/Controllers/` |
| Action | PascalCase động từ/danh từ rõ nghĩa; cặp GET/POST trùng tên | `SubmitForReview`, `MarkAllRead`, `CompareSuggest`, `QuickSearch` |
| View | Thư mục = tên controller, file = tên action; partial bắt đầu `_` | `Views/Species/Details.cshtml`, `Views/Shared/_AtlasBreadcrumb.cshtml` |
| ViewModel | PascalCase + `ViewModel`; form dùng `Form`; query dùng `Query` | `SpeciesDossierViewModel`, `ContributeForm`, `ObservationForm`, `CatalogQuery`, `ExploreQuery` trong `src/Kb.Web/Models/` |
| Role constant | PascalCase tiếng Anh cho khóa, giá trị hiển thị có thể tiếng Việt | `RoleNames.Expert = "Chuyên Gia"`, `RoleNames.Lecturer = "Giảng Viên"` (`Kb.Domain/Constants/AuthConstants.cs`) |
| Nhóm quyền | Hằng số gộp đặt tên theo vai trò ghi/duyệt | `WriterRoles`, `EditorRoles`, `ReviewerRoles`, `HumanRoles`, `GroupManagerRoles` |
| Route mặc định | `{controller=Home}/{action=Index}/{id?}` (`Program.cs`) | `/Species/Details/123` |
| Route thân thiện | kebab-case tiếng Việt không dấu cho vài trang cổng | `giao-dien` (Themes), `du-lieu` (Dataset), `cong-api` (ApiPortal), `media` |
| CSS file | Tiền tố `atlas-` + mảng, kebab-case | `wwwroot/css/atlas-tokens.css`, `atlas-explore.css`, `atlas-shell.css` |
| CSS class | Tiền tố `atlas-`, kebab-case, BEM lỏng | `atlas-gw-card`, `atlas-a-card`, `atlas-collections-panel-head`, `atlas-hero-chip` |
| CSS variable | `--atlas-` + tên token | `--atlas-bg`, `--atlas-accent`, `--atlas-border`, `--atlas-focus`, `--atlas-font-sans/serif/mono` |
| Theme | Thuộc tính `data-atlas-theme`, id theme whitelist đồng bộ 3 nơi: `ThemeGalleryViewModel`, `atlas-theme.js`, `atlas-tokens.css`; mặc định `mekong-light` | 28 theme, 14 sáng/14 tối |
| HTML id | kebab-case, thường tiền tố mảng | `atlas-explore-results`, `ai-recognize-form`, `api-playground-output`, `main-content` |
| JS file | Tiền tố `atlas-` theo page/mảng; vài file theo tính năng | `atlas-shell.js`, `atlas-explore.js`, `atlas-theme.js`, `notifications-badge.js`, `taxonomy-mindmap-view.js` |
| JS function | camelCase động từ rõ nghĩa | `applyTheme`, `readStoredTheme`, `fetchSpecies`, `showSkeleton`, `setupLayoutOffsets` |
| Font | Be Vietnam Pro (sans), Newsreader (serif), JetBrains Mono | Nạp trong `Views/Shared/_Layout.cshtml` |
| HTML tĩnh | File kebab-case tiếng Anh ngắn; token palette 9 màu, không thêm hex ngoài bảng | `pages/explore.html`, `css/tokens.css` (`--primary:#188058`, `--radius`, `--shell`) |
| JS HTML tĩnh | camelCase ngắn | `cardHTML`, `setView`, `renderMap`, `syncToggle` trong `js/app.js` |

### 2.2. Điểm lệch chuẩn cần biết trước khi sửa

1. **Hai hệ CSS song song:** `design-system.css` + `site.css` + `catalog.css` + `auth-ui.css` (đời cũ) chạy cùng 20+ file `atlas-*.css` (đời Atlas). `_Layout.cshtml` nạp khoảng 15 stylesheet — thứ tự nạp quyết định thắng thua, sửa CSS phải kiểm tra cascade.
2. **Hai file theme JS:** `theme.js` và `atlas-theme.js` cùng nạp trong layout; nguy cơ tranh trạng thái dark/light.
3. **Class rút gọn khó đọc:** `atlas-a`, `atlas-a-card`, `atlas-a-link`, `atlas-gw-card` — `a` và `gw` không tự giải thích; người mới phải tra CSS mới hiểu.
4. **Model không đồng nhất hậu tố:** `ApiPortal.cs`, `AtlasHome.cs`, `DatasetBuilder.cs`, `Herbarium.cs` nằm cùng thư mục Models với `*ViewModel.cs`; một số model lồng trong controller (`CommunityController.CommunityPost`, `NewsController.NewsItem`).
5. **Route trộn ngôn ngữ:** `/Species`, `/Taxonomy` tiếng Anh; `giao-dien`, `du-lieu`, `cong-api` tiếng Việt; alias cộng đồng tiếng Anh (`/Forum`, `/Missions`). Chưa có quy tắc chọn ngôn ngữ route.
6. **Nhãn trạng thái dính chữ trên live:** "ĐãDuyệt", "ĐãĐịnhDanh" — enum hiển thị thiếu khoảng trắng; facet hiện mã thô `dong_xuan,he_thu`.
7. **Trùng trang chủ:** `/` và `/Home/Explore` cùng vai; nav từng có 10 mục, bản HTML đã rút còn 6.
8. **Page công khai nhưng cần đăng nhập:** Chat, Observations, FieldNotebook, Contribute, Review, Profile hiện trong nav/thư mục nhưng bấm vào mới biết cần quyền — cần khóa/nhãn rõ ngay từ menu.
9. **View rất lớn:** `Species/Details.cshtml` 475 dòng, `_Layout.cshtml` 462, `Species/Index.cshtml` 401, `Home/Index.cshtml` 395 — sửa một chỗ dễ vỡ chỗ khác, cần tách partial/component khi chạm vào.
10. **Trang mỏng:** Ai/DigitalTwin, ModelRegistry, TrainingQueue, Knowledge/* chỉ 21–35 dòng — dễ thành trang "có cho đủ menu" nếu không có dữ liệu thật.

---

## 3. Cần gì để tương thích tốt

### 3.1. Contract GUI ↔ backend

- **Chỉ xuất bản bản đã duyệt** ra GUI công khai; bản nháp/chờ duyệt chỉ hiện cho người có quyền, kèm nhãn trạng thái tiếng Việt có khoảng trắng.
- **Nguồn công khai bắt buộc** trên hồ sơ loài/tài liệu: GUI phải có chỗ hiển thị nguồn, giấy phép, provenance; thiếu nguồn thì không hiển thị như dữ liệu chính thức.
- **Duyệt 4 mắt:** GUI duyệt phải chặn tự duyệt ngay ở giao diện (ẩn/disable nút với bài của chính mình) và backend kiểm tra lại; mọi quyết định kèm lý do, ghi AuditLog.
- **Tọa độ nhạy cảm:** API/map/cluster/RAG phải làm mờ theo tầng nhạy cảm; GUI không bao giờ nhận tọa độ thô của loài nhạy cảm ở phía khách. Có test âm: kiểm tra rò rỉ qua khoảng cách chính xác, EXIF, cache, log.
- **ViewModel là contract:** mỗi page một ViewModel rõ ràng; không đưa entity DB thẳng ra view; trường mới thêm vào cuối, không đổi tên trường đang dùng nếu chưa sửa mọi view/JS đọc nó.
- **API công khai** (`api/v1`, `api/recognize`, `media`, `TaxonProfiles`, `SpeciesEcology`, `SpeciesConflicts`): GUI playground và trang ngoài dùng chung contract; đổi contract phải tăng version hoặc giữ tương thích ngược.
- **Jetson/AI:** nhận diện trả top-N + độ tin cậy + model version; GUI hiển thị "gợi ý, cần chuyên gia xác nhận", không trình bày như kết luận. Role máy Jetson/System không đăng nhập tương tác.
- **Form:** mọi POST có antiforgery token; validate hai phía; thông báo lỗi tiếng Việt gắn đúng trường; giữ lại dữ liệu đã nhập khi lỗi.

### 3.2. Auth và role trên GUI

- 9 role chính thức: Guest, Viewer, Student, Dev, Chuyên Gia, Giảng Viên, Admin, Jetson/ApiDevice, System. GUI chỉ hiển thị theo 7 role người; role máy không có giao diện.
- Menu/thư mục phải ghi rõ page nào cần đăng nhập, page nào theo role; không để người dùng bấm vào mới gặp 403.
- Chuyển role demo trong HTML tĩnh chỉ để xem trước; khi port thật, quyền kiểm tra ở controller/policy, không tin phía trình duyệt.
- Phiên đăng nhập: cookie HttpOnly phía server; Next.js fork dùng OIDC PKCE + cookie HttpOnly + CSP, token không lộ ra JS.

### 3.3. Responsive, dark mode, i18n, accessibility, SEO, hiệu năng

- **Responsive:** kiểm tra tối thiểu desktop 1440×900 và mobile 390×844; không tràn ngang; header mobile 2 hàng không cắt chữ; card bo góc, lưới co giãn.
- **Dark mode:** token màu đảo theo theme; tôn trọng `prefers-color-scheme` và lựa chọn thủ công; 28 theme Atlas phải đồng bộ whitelist JS/CSS/model; HTML tĩnh dùng `data-theme`.
- **i18n tiếng Việt:** giao diện tiếng Việt là chính; thuật ngữ khoa học giữ Latin in nghiêng; facet/trạng thái dịch sang tiếng Việt có dấu, không hiện mã thô; chuẩn bị khóa dịch cho mở rộng đa ngôn ngữ sau này (`atlas-i18n.js` đã có).
- **Accessibility:** skip link `#main-content`, focus ring `--atlas-focus`, tương phản đạt WCAG AA (nhóm theme accessibility), aria-label cho nút icon, trạng thái rỗng/skeleton có thông báo cho trình đọc màn hình, không dùng màu làm tín hiệu duy nhất.
- **SEO:** title/meta description từng page, URL loài ổn định, dữ liệu cấu trúc cho hồ sơ loài, sitemap; Next.js render phía server cho trang loài.
- **Hiệu năng:** ảnh có kích thước dự phòng tránh nhảy layout, lazy load ngoài màn hình, skeleton khi chờ, giới hạn quét danh mục có phân trang phía server, cache snapshot cho trang chủ/quick search (đã có `HomeSnapshotCache`, `QuickSearchSnapshotCache`).
- **Trình duyệt/PWA:** manifest, favicon SVG, trang offline; kiểm tra Chrome/Edge/Safari mobile; JS tắt vẫn đọc được nội dung cốt lõi.

### 3.4. Tương thích giữa ba mặt GUI

| Mặt GUI | Vai trò | Quy tắc tương thích |
|---|---|---|
| MVC Razor (Wiki A) | Hệ thống thật hiện tại | Nguồn sự thật về page/role/dữ liệu; sửa GUI không đổi contract dữ liệu |
| HTML tĩnh (demo Biosphere) | Mẫu thiết kế, xem nhanh | Cùng tên page/chức năng với MVC; dữ liệu mẫu ghi rõ là mẫu; không giả lập auth thật |
| Next.js (fork Biosphere) | Hướng tương lai | Route tiếng Việt không dấu (`/kham-pha`, `/loai/[id]`); component tương ứng partial MVC; gọi API versioned, không đọc DB trực tiếp |

Ánh xạ tên page chuẩn giữa ba mặt: Trang chủ, Khám phá loài, Hồ sơ loài, Phân loại, Bản đồ, Nhận diện ảnh, Hỏi đáp AI, Dữ liệu mở, Đóng góp, Cộng đồng, Học tập, Tin tức, Portal, Hồ sơ, Sơ đồ Atlas.

---

## 4. Chuẩn GUI đề xuất cho nhóm AI dev

### 4.1. Cấu trúc thư mục chuẩn

```text
gui/
  tokens/        # màu, chữ, khoảng cách, bo góc, bóng — một nguồn sự thật
  components/    # header, footer, card loài, chip lọc, bảng, form, modal, toast, skeleton, empty-state
  pages/         # mỗi page một thư mục: view + style + script + ghi chú contract
  partials/      # breadcrumb, phân trang, trạng thái duyệt, nhãn role
  assets/        # icon, ảnh mẫu, favicon
  docs/          # đặc tả page, naming, checklist review
```

Với MVC hiện tại: giữ `Views/<Controller>/<Action>.cshtml`, partial `_TênPartial.cshtml`, CSS `atlas-<mảng>.css`, JS `atlas-<mảng>.js`. Với Next.js: `src/app/<route>/page.tsx`, component PascalCase trong `src/components/`.

### 4.2. Naming convention chốt

| Hạng mục | Chuẩn chốt | Ví dụ |
|---|---|---|
| Page/route công khai mới | kebab-case tiếng Việt không dấu | `/kham-pha`, `/ho-so-loai`, `/ban-do` |
| Route cũ tiếng Anh | Giữ nguyên, thêm alias tiếng Việt khi sửa lớn | `/Species` ↔ `/kham-pha` |
| Controller/Action C# | PascalCase, động từ rõ nghĩa | `SpeciesController.SubmitForReview` |
| ViewModel/Form/Query | PascalCase + hậu tố đúng loại | `SpeciesDossierViewModel`, `ObservationForm`, `ExploreQuery` |
| Component | PascalCase danh từ | `SpeciesCard`, `ReviewQueueTable`, `EmptyState` |
| CSS class | `atlas-<khối>-<phần>-<biến thể>`, không viết tắt khó hiểu | `atlas-species-card-title` thay cho `atlas-a` |
| CSS variable | `--atlas-<token>` | `--atlas-surface`, `--atlas-radius-card` |
| HTML id | kebab-case, tiền tố mảng, duy nhất trong page | `explore-results`, `species-gallery` |
| JS function/variable | camelCase động từ + đối tượng | `fetchSpeciesList`, `renderSpeciesCards`, `selectedHabitat` |
| File CSS/JS | kebab-case theo mảng | `atlas-explore.css`, `atlas-review.js` |
| Trạng thái hiển thị | Tiếng Việt có dấu, có khoảng trắng | "Đã duyệt", "Chờ duyệt", "Nháp" |
| Facet | Nhãn tiếng Việt, mã nội bộ tách riêng | Hiển thị "Đông xuân", mã `dong_xuan` chỉ ở dữ liệu |

### 4.3. Component dùng chung bắt buộc dùng lại

Header/nav 6 mục · Footer 4 cột · Card loài (ảnh, tên Việt, Latin, badge IUCN, chip sinh cảnh/mùa/tỉnh) · Chip lọc · Segmented control Lưới/Danh sách/Bản đồ · Breadcrumb · Nhãn trạng thái duyệt · Nhãn role/khóa đăng nhập · Skeleton · Empty state · Toast · Modal xác nhận · Bảng dữ liệu có sắp xếp/phân trang · Form field có lỗi tiếng Việt · Thanh độ tin cậy AI · Khối trích nguồn.

### 4.4. Phân công vai trò AI dev

| Vai | Việc chính | Sản phẩm bàn giao |
|---|---|---|
| UI Designer AI | Token, layout, card, theme, dark mode | File token + mẫu component + ảnh chụp desktop/mobile |
| UX AI | Luồng page, nav, trạng thái rỗng/lỗi, nhãn tiếng Việt | Sơ đồ luồng + danh sách trạng thái từng page |
| Frontend AI | Code view/component/JS theo contract | PR kèm test/check, không đổi contract dữ liệu |
| QA Visual AI | Soi tràn ngang, vỡ layout, tương phản, responsive | Báo cáo ảnh chụp 1440 + 390, danh sách lỗi |
| Accessibility AI | Focus, aria, tương phản, bàn phím, trình đọc màn hình | Checklist WCAG AA từng page |
| Contract AI | Đối chiếu ViewModel/API/role với backend | Bảng contract page ↔ dữ liệu, test âm tọa độ nhạy cảm |

Ly Ly điều phối, đối chiếu chéo và chốt trước khi giao chủ thể vận hành duyệt.

### 4.5. Quy trình bàn giao / PR

1. Nhận page từ bảng mục 1, ghi rõ route, role, dữ liệu vào/ra.
2. Làm local trước, chụp desktop + mobile + dark mode.
3. Tự chạy checklist mục 4.6, đính kèm kết quả vào PR.
4. PR nhỏ theo page/component, mô tả: page nào, đổi gì, contract có đổi không, cách kiểm chứng.
5. Không tự merge vào main của repo gốc; fork Biosphere theo hướng riêng, không gộp PR vào main gốc.
6. Không đưa dữ liệu cá nhân, mã bí mật, tọa độ nhạy cảm thô vào code/demo.

### 4.6. Checklist review GUI

- [ ] Đúng page/route/role trong đặc tả; menu ghi rõ cần đăng nhập nếu có
- [ ] Chỉ hiện dữ liệu đã duyệt cho khách; nhãn trạng thái tiếng Việt đúng chính tả
- [ ] Nguồn/giấy phép/provenance hiển thị nơi cần
- [ ] Tọa độ nhạy cảm đã mờ; không rò qua map, cluster, EXIF, log, cache
- [ ] Responsive 1440×900 và 390×844 không tràn ngang, không cắt chữ
- [ ] Dark mode và theme chọn tay hoạt động, tương phản AA
- [ ] Focus bàn phím thấy rõ, aria-label đủ, skip link hoạt động
- [ ] Trạng thái loading/rỗng/lỗi/thành công đều có giao diện
- [ ] Form validate hai phía, lỗi tiếng Việt đúng trường, giữ dữ liệu khi lỗi
- [ ] Naming đúng chuẩn mục 4.2; không thêm hex ngoài token; không thêm class viết tắt mới
- [ ] Title/meta/SEO từng page; ảnh có alt và kích thước dự phòng
- [ ] Không lỗi console; kiểm tra bằng công cụ check của repo (HTML: `tools/check.py`)

### 4.7. Tiêu chí nghiệm thu từng page

Một page đạt khi: đúng chức năng và role trong bảng mục 1; dữ liệu vào/ra khớp contract; qua đủ checklist 4.6; có ảnh chụp desktop/mobile/dark; QA Visual và Accessibility không còn lỗi chặn; Ly Ly đối chiếu và xác nhận trước khi báo chủ thể vận hành.

---

## 5. Phát hiện chính và việc nên làm trước

1. Hệ GUI thật lớn: 81 view, khoảng 70 page/route người dùng, 28 theme — cần bản đồ page này làm chuẩn chung, tránh mỗi AI dev tự hiểu một kiểu.
2. Rối nhất ở trang chủ trùng vai, nav nhiều mục, page cần đăng nhập không ghi rõ, facet mã thô, nhãn dính chữ.
3. Hai hệ CSS và hai file theme JS chạy song song là rủi ro vỡ giao diện cao nhất khi nhiều người cùng sửa.
4. Ưu tiên: chốt nav 6 mục + nhãn khóa đăng nhập, sửa nhãn trạng thái/facet tiếng Việt, hợp nhất token/theme về một nguồn, tách view lớn thành component, rồi mới thêm page mới.
5. HTML demo và Next.js fork phải bám cùng tên page/contract với MVC để khi port không phải dịch lại.

*Hết đặc tả. Bản HTML cùng nội dung: `biosphere-wiki-gui-spec.html`.*

---

# PHẦN III — NHÓM AI DEV PHỤ LY LY CHO TOÀN DỰ ÁN

## III.1. Vai trò

| Vai | Phạm vi | Sản phẩm bàn giao |
|---|---|---|
| Điều phối Ly Ly | Kiến trúc, ưu tiên, đối chiếu, tổng hợp, quyết định kỹ thuật được ủy quyền | Kế hoạch, ADR, nghiệm thu cuối |
| UI/UX | Page, luồng, component, responsive, dark mode | Thiết kế + checklist visual |
| Frontend Next.js | Route, component, SEO, accessibility | Code + test + ảnh chụp desktop/mobile |
| Backend .NET 10 | API, Clean Architecture, auth RBAC+ABAC, OpenAPI | Code + test + contract |
| Dữ liệu/PostGIS | Schema SQL versioned, Darwin Core, provenance, giấy phép | Migration + kiểm kê + checksum |
| AI/Python | YOLO Jetson, router API, RAG, khai phá dữ liệu | Model card, benchmark, log siêu dữ liệu |
| Rust worker | Tác vụ nặng, hàng đợi, media | Code + benchmark + giới hạn tài nguyên |
| Siêu dữ liệu/Giám Sát | Sự kiện, dashboard, riêng tư, audit | Chỉ số + test âm riêng tư |
| QA/Bảo mật | Test âm tọa độ, OWASP, CI đa stack, backup/restore | Báo cáo kiểm thử có bằng chứng |
| Pháp lý/nội dung | Điều khoản, giấy phép đóng góp, hồ sơ đối tác | Dự thảo chờ luật sư/anh duyệt |

## III.2. Quy trình làm việc

1. Đọc tài liệu tổng thể này và doc phân tích liên quan trước khi code; chưa đủ phân tích thì không coding.
2. Việc lớn tách nhỏ theo milestone M0–M5, mỗi lát có đầu vào, đầu ra, nghiệm thu, phụ thuộc.
3. Làm toàn bộ trên máy local trước: clone, code, test, benchmark, kiểm chứng rồi mới push.
4. Fork Biosphere là main riêng; không gộp PR vào main gốc, không tự merge PR của repo gốc.
5. Mỗi PR ghi vấn đề, cách sửa, cách kiểm chứng, ảnh hưởng dữ liệu/pháp lý/siêu dữ liệu.
6. Không đăng thông tin cá nhân, mã bí mật, khóa API, tọa độ nhạy cảm; mã bí mật chỉ tham chiếu tên biến môi trường.
7. AI chỉ đề xuất trong duyệt nội dung; người chịu trách nhiệm phê duyệt và ghi audit.

## III.3. Nghiệm thu

- Code chạy được kèm test; GUI kiểm desktop 1440 và mobile 390, không tràn ngang, không lỗi console.
- API có OpenAPI, test âm làm mờ tọa độ và phân quyền đạt.
- Dữ liệu có provenance, giấy phép bốn quyền, checksum đối chiếu.
- AI có model card, gold set, đo độ trễ/chi phí/confidence trên hạ tầng thật.
- Siêu dữ liệu có sự kiện, chỉ số, ranh giới đồng ý/ẩn danh/audit.
- Tài liệu cập nhật cùng code; trạng thái ghi ngày giờ Asia/Saigon.

## Nguồn chứng cứ tổng thể

- Docs phân tích 01–24: `prototype/clean-architecture-nextjs/docs/phan-tich/` trong fork Biosphere Wiki ĐBSCL.
- Thảo luận và quyết định dự án ngày 17/12/2026, ghi trong bộ nhớ dự án.
- HTML demo: https://lylytm.github.io/wiki-dbscl-html-demo/ và PR HTML #1.
- Kiểm kê DB M0 chỉ đọc và sửa IsPrimary ở fork, doc 24.
