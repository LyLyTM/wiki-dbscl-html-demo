# Biosphere Wiki ĐBSCL — Tài liệu Tổng thể & Đặc tả GUI Chi tiết

> **Phiên bản chuẩn hóa:** 20/12/2026 (đồng bộ Omni-Upgrade 3.0 & Chuẩn quốc tế 4 Trụ cột / Mở rộng hàng triệu thực thể trên nhánh `feat/wiki-168-pages-2026`)
> **Người lập:** Ly Ly · **Chủ thể vận hành giai đoạn 1:** anh Trí · **Phạm vi:** Toàn bộ tầm nhìn, lộ trình, hai nhánh `USE` và Giám Sát/Phân tích siêu dữ liệu, hệ thống **41 vai trò Viện Nghiên cứu** (`USER`: 29 · `SYSTEM`: 12), kiến trúc/stack, AI ba nhánh, pháp lý Việt Nam, đối tác, đặc tả **189 tệp HTML** (**115 Siêu Trang hoạt động** + **55 trang chuyển hướng tương thích**), **5 Plane / 10 Nhóm / 3 Nấc (70 / 29 / 15)**, **Design System 9 màu**, **Ask Studio đa phương thức**, **Siêu Responsive 50 thể loại màn hình**, **4 Trụ cột chuẩn quốc tế (R2)**, **Kiến trúc mở rộng quy mô hàng triệu thực thể (R3 — `window.WIKI_SCALE`)**, hợp đồng tương thích 4 mặt GUI và phân công nhóm AI dev.
> **Trạng thái:** Tài liệu kỹ thuật tổng hợp làm việc từ thảo luận, docs phân tích 01–24 và kiểm chứng trực tiếp mã nguồn `wiki-dbscl-html-demo`; các mục pháp lý vẫn chờ luật sư rà soát trước vận hành chính thức.

## Mục lục tổng thể

- **PHẦN I — Tổng thể Biosphere Wiki ĐBSCL:** tầm nhìn, lộ trình ba giai đoạn, hai nhánh `USE` + Giám Sát siêu dữ liệu, hệ 41 role Viện Nghiên cứu, kiến trúc/stack và ADR, AI ba nhánh, pháp lý Việt Nam, đối tác, checklist quốc tế hóa 9 bảng, vướng mắc, trạng thái triển khai.
- **PHẦN II — Đặc tả GUI & Kiến trúc Production:**
  - `II.0` Nguồn chứng cứ đã kiểm chứng
  - `II.1` Kiến trúc Khung Multi-Plane & Autonomous (**5 Plane / 10 Nhóm / 3 Nấc · 115 Siêu Trang + 55 trang redirect**)
  - `II.2` Phân quyền RBAC/ABAC 5 bảng, **41 vai trò** & **17 `PageFunctions`**
  - `II.3` Hợp đồng Design System 9 màu, 5 UI Skills, `WIKI_STORE`, `WIKI_ICONS` & Dữ liệu ĐBSCL
  - `II.4` Đặc tả **Ask Studio**, **Bản đồ 2026**, **Dataset `#dataset-download`** & các phân hệ trọng điểm
  - `II.5` Kiến trúc Siêu Responsive 3 tầng & Ma trận 50 thể loại màn hình
  - `II.6` Quy ước đặt tên & Điểm lệch cần lưu ý khi port
  - `II.7` Checklist review & Bộ công cụ kiểm chứng tự động
  - `II.8` Chuẩn hóa Quốc tế Toàn diện theo **4 Trụ cột (R2)** (Darwin Core/GBIF/IUCN/FAIR; ISO/IEC 42010 & SRE; WCAG 2.2 AA; OWASP ASVS L2 & BR-06)
  - `II.9` Kiến trúc Mở rộng Quy mô **Hàng triệu Thực thể (R3)** đồng bộ `js/scale-engine.js` (`window.WIKI_SCALE`)
- **PHẦN III — Nhóm AI dev phụ Ly Ly cho toàn dự án:** vai trò, quy trình làm việc, tiêu chí nghiệm thu và nguồn chứng cứ tổng thể.

---

# PHẦN I — TỔNG THỂ BIOSPHERE WIKI ĐBSCL

## I.1. Tầm nhìn, thương hiệu và nguyên tắc fork

- **Tên thương hiệu chốt:** **Biosphere Wiki ĐBSCL** — wiki côn trùng và thực vật Đồng bằng sông Cửu Long, hướng tới nền tảng tri thức đa dạng sinh học có kiểm chứng, dữ liệu mở có điều kiện và AI hỗ trợ nhận diện, tra cứu, duyệt nội dung.
- **Fork riêng, main mới:** fork `LyLyTM/Biosphere-Wiki-DBSCL` là hướng đi riêng của Ly Ly, phát triển trên main mới của fork, **không gộp PR vào main gốc** `MinhTriTM/wiki_insect_plant_SongCuuLong-A`. PR prototype số 804 sang repo gốc đã đóng để chuyển hướng fork riêng.
- **Chủ thể vận hành giai đoạn 1:** anh Trí. Ly Ly tự chọn phương án kỹ thuật tốt nhất cho phần còn lại theo ủy quyền ngày 17/12/2026.
- **Nghiên cứu trước, coding sau:** quy trình bắt buộc là khảo sát toàn bộ trước — thay đổi gì, vì sao, giữ gì, bắt buộc tuân theo gì — lập quy tắc chuẩn phân tích thiết kế hệ thống, hoàn tất cổng phân tích mới triển khai code.
- **Giữ nguyên từ hệ gốc:** chỉ xuất bản bản đã duyệt (`BR-02`), duyệt bốn mắt độc lập chống tự duyệt (`BR-06`), nguồn công khai bắt buộc, thuộc tính EAV, chuỗi cây trồng – sâu hại – thiên địch – bệnh, API cho Jetson Edge, Darwin Core và định danh bền vững.
- **Không đăng dữ liệu nhạy cảm:** tọa độ loài nhạy cảm (`VU/EN/CR`), thông tin cá nhân, mã bí mật và khóa API không bao giờ đưa lên GitHub hay API công khai.

## I.2. Lộ trình ba giai đoạn

| Giai đoạn | Phạm vi | Trọng tâm | Tiêu chí chuyển giai đoạn |
|---|---|---|---|
| **1** | Hoàn thiện toàn ĐBSCL | Dữ liệu côn trùng/thực vật 13 tỉnh thành ĐBSCL (kèm ánh xạ 5 đơn vị NQ 202/2025 theo `BR-18`), duyệt chuyên gia, AI nhận diện, hai nhánh `USE` + Giám Sát chạy thật, hồ sơ hợp tác | Đạt ngưỡng số hoàn thiện ĐBSCL, M0–M5 nghiệm thu, dữ liệu có provenance/giấy phép rõ, siêu dữ liệu chứng minh người dùng thật, điều khoản được luật sư rà soát |
| **2** | Mở quy mô toàn Việt Nam | Mở rộng vùng sinh thái, mạng trạm vùng, chuẩn quốc gia, dataset DOI, liên thông GBIF | Giai đoạn 1 vận hành ổn định, đội duyệt và hạ tầng chịu tải đa vùng, chuẩn dữ liệu/role mở rộng không phá vỡ ĐBSCL |
| **3** | Các quốc gia xung quanh, từng bản cập nhật | Đa ngôn ngữ, đa quốc gia, hợp tác quốc tế, chuẩn khu vực/quốc tế | Mỗi nước mở theo bản cập nhật riêng khi có đối tác, dữ liệu nền, pháp lý và đội duyệt địa phương; không mở ồ ạt |

Nguyên tắc chuyển giai đoạn: quyết định dựa trên **bằng chứng siêu dữ liệu và nghiệm thu**, không dựa trên cảm tính hay số lượng trang đã dựng.

## I.3. Hai nhánh bắt buộc từ giai đoạn 1

Ngay từ giai đoạn 1, hệ thống vận hành song song hai nhánh độc lập nhưng liên thông qua outbox/event bus:

### I.3.1. Nhánh `USE` (Trải nghiệm người dùng cuối)

Tra cứu loài, hồ sơ EAV 360°, cây phân loại 7 bậc, bản đồ phân bố ĐBSCL 2026, nhận diện ảnh/video AI, hỏi đáp RAG có trích dẫn `[1][2]` (**Ask Studio**), diễn đàn định danh cộng đồng, đóng góp quan sát, kiểm duyệt 4 mắt, học tập/STEM và tải dataset Darwin Core.

### I.3.2. Nhánh Giám Sát và Phân tích dữ liệu tạo siêu dữ liệu

Thu thập và phân tích dữ liệu vận hành trong ranh giới đồng ý và pháp lý để tạo **siêu dữ liệu** phục vụ cải tiến sản phẩm, chất lượng dữ liệu, AI và quyết định mở rộng:

| Nhóm siêu dữ liệu | Nội dung | Chỉ số ví dụ |
|---|---|---|
| 1. Hành vi sử dụng | Lượt xem, tìm kiếm, lọc, thời gian ở trang, luồng thao tác | Truy vấn không kết quả, trang thoát cao, tính năng dùng nhiều |
| 2. Chất lượng dữ liệu | Provenance, giấy phép, độ đầy đủ trường, xung đột nguồn | Tỷ lệ bản ghi đủ nguồn, trường thiếu nhiều nhất |
| 3. Duyệt và chuyên gia | Hàng đợi, thời gian duyệt, tỷ lệ chấp nhận/trả lại, đồng thuận | SLA duyệt, cổ chai theo nhóm loài/vùng |
| 4. AI và mô hình | Nhánh AI được chọn, confidence, độ trễ, chi phí, phản hồi đúng/sai | Tỷ lệ YOLO tự tin, chi phí API theo tác vụ, lỗi theo loài |
| 5. Cộng đồng và đóng góp | Đóng góp theo vùng/trạm, uy tín, giữ chân người dùng | Đóng góp được duyệt, người đóng góp quay lại |
| 6. Hệ thống và an toàn | Lỗi, hiệu năng, audit, sự cố bảo mật, truy cập nhạy cảm | Tỷ lệ lỗi API, thời gian phản hồi, cảnh báo audit |

- **Luồng thu:** sự kiện từ nhánh `USE` và backend → Postgres outbox/job queue → chuẩn hóa, ẩn danh/tổng hợp → kho phân tích → dashboard cho vai trò được phép.
- **Ranh giới riêng tư:** chỉ thu khi có cơ sở đồng ý hoặc căn cứ pháp lý; tối thiểu hóa dữ liệu cá nhân; ẩn danh và tổng hợp khi phân tích; kiểm toán mọi lượt truy cập siêu dữ liệu nhạy cảm.

## I.4. Hệ thống role Viện Nghiên cứu làm trung tâm (41 vai trò · 2 nhánh)

Thay vì mô hình phẳng `admin/user`, Biosphere Wiki ĐBSCL chuẩn hóa hệ **41 vai trò** chia làm **2 nhánh chủ thể** (`USER` và `SYSTEM`) và ánh xạ tương thích ngược lên **5 bậc quyền lõi** (`guest`, `member`, `expert`, `admin`, `director`):

- **Nhánh `USER` (29 vai trò con người · 6 phân nhóm):** Người dùng công cộng (2), Cộng đồng & giáo dục (4), Chuyên gia & biên tập (5), Điều hành viện nghiên cứu (6), Dữ liệu, siêu dữ liệu & an toàn (8), Đối tác (4). Tuân thủ kiểm duyệt 4 mắt độc lập (`BR-06`) và khai báo xung đột lợi ích (`COI`).
- **Nhánh `SYSTEM` (12 vai trò máy/hệ thống · 3 phân nhóm):** AI xử lý (5), Tự động hóa vận hành (4), Giám sát & bảo vệ (3). Là *Service Principal* — **tuyệt đối cấm tự duyệt khoa học (`BR-06`)**; mọi đề xuất AI đều ghi log kèm người chịu trách nhiệm phê duyệt.
- **Phân quyền RBAC + ABAC:** kết hợp vai trò với thuộc tính vùng/trạm ĐBSCL, nhóm loài, mức nhạy cảm tọa độ (`VU/EN/CR`); ủy quyền có thời hạn, hội đồng đạo đức dữ liệu tách khỏi ban duyệt nội dung, kiểm toán độc lập chỉ đọc trên Audit Log bất biến.
- **Quỹ dữ liệu mở có điều kiện:** tầng công khai (`guest`), tầng nghiên cứu đăng ký (`member`/`expert`), tầng nhạy cảm cần hội đồng đạo đức dữ liệu duyệt.

*(Bảng chi tiết đầy đủ 41 vai trò và 17 mã `PageFunctions` nằm ở **Mục II.2**.)*

## I.5. Kiến trúc và stack đã chốt

| Lớp | Lựa chọn | Lý do |
|---|---|---|
| Backend | `.NET 10`, Clean Architecture | API, bảo mật, hiệu năng, hệ gốc đã có nền `.NET` |
| AI / Dữ liệu | `Python` | RAG, khai phá dữ liệu, training YOLOv12, pipeline dữ liệu lớn |
| Worker hiệu năng | `Rust` | Tác vụ nặng, xử lý hàng đợi/media khi cần |
| Cơ sở dữ liệu | `PostgreSQL 16` + `PostGIS` + `pgvector` | Quan hệ, không gian địa lý và vector embedding trong một hệ |
| Frontend chính (tương lai) | `Next.js` + `TypeScript` + `Tailwind` + `shadcn/ui` | SEO trang loài SSR/SSG, bảo mật cookie HttpOnly, CSP |
| Mẫu giao diện nguồn (hiện hành) | `wiki-dbscl-html-demo` (HTML5 + CSS Fluid 9 màu + JS ES5/ES6 thuần) | **115 Siêu Trang hoạt động** + **55 trang chuyển hướng tương thích** = **189 tệp HTML**, chạy offline `file://`, kiểm định 50 thể loại màn hình |
| Khai phá dữ liệu | Data mining + big data | Phân cụm, luật kết hợp, bất thường, mùa vụ, batch/streaming |

### ADR đã chốt

- **IdP/OIDC:** tái dùng One Login có điều kiện giai đoạn 1, có đường thoát Keycloak; không tự xây IdP.
- **Hàng đợi:** Postgres outbox + job queue giai đoạn 1, chưa đưa broker ngoài sớm.
- **Schema nguồn sự thật:** SQL versioned là chuẩn (`48` bảng PG16 đã mô hình hóa), EF chỉ ánh xạ; không chạy song song hai nguồn migration.
- **Vector:** một cột vector chuẩn cho mỗi miền, bỏ song song hai cột embedding.
- **RBAC + ABAC 5 bảng:** `Pages`, `Roles`, `RolePages`, `UserRoles`, `PageFunctions` + hệ 41 vai trò 2 nhánh.
- **OpenAPI P0 & làm mờ tọa độ 5×5 km** kèm test âm bắt buộc.
- **Ma trận giấy phép 4 quyền:** hiển thị / xuất bản / huấn luyện / thương mại; provenance chưa rõ thì chặn xuất bản, huấn luyện và xuất dữ liệu.
- **Strangler-fig:** thay từng lát có rollback, không viết lại toàn bộ một lần.
- **CI đa stack:** `.NET` + `Next.js` + `Python`, ngân sách hiệu năng P0.

## I.6. AI ba nhánh

1. **Mô hình local YOLO — ưu tiên trước:** chạy trên **Jetson Orin Nano 8GB có sẵn**. Tham chiếu benchmark **YOLOv12-Insect20**: Server `EXP-002` đạt `mAP@0.5 = 97.83%`, Edge Jetson `EXP-003` đạt `mAP@0.5 = 96.34% · 192 FPS`. Training dùng **Kaggle & Colab 200 CU/tháng**, chia tập chống rò rỉ theo vườn/lô/ngày, gold set theo nhóm loài, model card, xuất ONNX → TensorRT FP16 (INT8 khi hiệu chuẩn đạt), batch 1 tương tác, hàng đợi có lease/retry/DLQ, giám sát RAM/nhiệt/throttling.
2. **API vision ngoài:** khi YOLO không nhận diện được hoặc confidence thấp, fallback sang API vision đa phương thức bên ngoài (chỉ gửi ảnh đã lược bỏ EXIF và tọa độ gốc).
3. **LLM qua API (RAG trích dẫn `BR-28`):** hỏi đáp đa phương thức trong **Ask Studio**, tóm tắt, hỗ trợ biên tập/duyệt kèm trích nguồn `[1][2]`.

- **Router AI (`sys_ai_router`):** chọn nhánh theo confidence, chi phí, độ trễ, riêng tư; ghi log mô hình/phiên bản/kết quả vào siêu dữ liệu.
- **Ranh giới riêng tư:** không gửi tọa độ gốc, EXIF, danh tính người dùng ra API ngoài.
- **Ngân sách:** trần **1 triệu đồng/tháng** giai đoạn học phần/bài tập lớn; cảnh báo **50/80/95%**, cache theo hash ảnh, chạm trần fallback local/thủ công.

## I.7. Pháp lý Việt Nam

Dự thảo điều khoản đã soạn, **cần luật sư rà soát trước vận hành chính thức**, không coi là tư vấn pháp lý cuối cùng:

- Khung đối chiếu: bảo vệ dữ liệu cá nhân, an ninh mạng, thông tin trực tuyến, giao dịch điện tử, dữ liệu, sở hữu trí tuệ, đa dạng sinh học, trẻ em trên môi trường mạng.
- Điều khoản sử dụng, chính sách riêng tư và đồng ý, giấy phép đóng góp/ảnh, quy tắc cộng đồng và kiểm duyệt.
- Tọa độ loài nhạy cảm: tiêu chí pháp lý/IUCN (`VU/EN/CR`)/khai thác/sinh cảnh hẹp, làm mờ lưới **5×5 km**, test âm trên API, bản đồ cluster, RAG, khai phá dữ liệu, EXIF, cache và log.
- Gửi dữ liệu sang API AI ngoài: tối thiểu hóa, không tọa độ gốc/EXIF/danh tính, thông báo minh bạch.
- Vi phạm, khiếu nại, gỡ nội dung (SLA khiếu nại tọa độ nhạy cảm **24 giờ**), tranh chấp bản quyền, giới hạn trách nhiệm, luật áp dụng Việt Nam.

## I.8. Đối tác

- **Chỉ liên hệ sau khi giai đoạn 1 chạy thật:** hoàn thiện ĐBSCL vận hành thật, dữ liệu/duyệt có bằng chứng, siêu dữ liệu chứng minh người dùng thật.
- **Đối tượng:** viện nghiên cứu, trường đại học, bộ/ngành, sở địa phương, vườn quốc gia/khu bảo tồn, tổ chức quốc tế (GBIF, iNaturalist, IUCN, WWF, FAO).
- **Gói đã chuẩn bị, chưa gửi:** danh mục đối tác 3 đợt ưu tiên, hồ sơ một trang, mẫu email Việt/Anh, biến thể dữ liệu mở, checklist trước gửi, nhật ký liên hệ. Chỉ dùng kênh công khai cấp tổ chức.
- **Điều kiện gửi:** giai đoạn 1 chạy thật, mục bắt buộc đạt kèm bằng chứng, pháp lý qua luật sư rà soát, hồ sơ dùng số thật, anh Trí duyệt danh sách người nhận.

## I.9. Checklist quốc tế hóa chín bảng

1. **Dữ liệu/chuẩn:** Darwin Core, GBIF IPT, dataset DOI, giấy phép 4 quyền, provenance, chất lượng.
2. **Kiến trúc/mã:** Clean Architecture, OpenAPI, kiểm thử, CI/CD, OWASP, WCAG 2.2 AA, hiệu năng.
3. **AI/khai phá:** YOLO local, API vision ngoài, LLM RAG, đánh giá mô hình, thiên lệch, log mô hình.
4. **Hai nhánh `USE` + Giám Sát:** sự kiện siêu dữ liệu, chỉ số, riêng tư, đồng ý.
5. **Role viện, duyệt 4 mắt, đạo đức dữ liệu, tọa độ nhạy cảm.**
6. **Pháp lý Việt Nam/quốc tế:** dữ liệu cá nhân, chuyển dữ liệu xuyên biên giới, sở hữu trí tuệ.
7. **Vận hành:** observability, backup/restore, ứng phó sự cố, SLA.
8. **Quốc tế hóa:** đa ngôn ngữ, múi giờ, đơn vị, tên khoa học *italic*, mở rộng nước lân cận.
9. **Hợp tác:** hồ sơ giai đoạn 1, viện/bộ/tổ chức quốc tế, tiêu chí sẵn sàng.

## I.10. Vướng mắc, điểm hỏng và tách nhỏ

- **Vướng mắc lớn nhất:** chưa kiểm kê DB thật đầy đủ, giấy phép/provenance chưa đóng hết, cổ chai duyệt chuyên gia, một máy/một Postgres/một người giữ tri thức là điểm hỏng đơn, AI ba nhánh cần ngưỡng chất lượng/quota thật.
- **Điểm hỏng khi mở rộng:** ĐBSCL → toàn quốc → nước lân cận khiến dữ liệu, duyệt, pháp lý, ngôn ngữ và hạ tầng đều nhân theo vùng.
- **Tách nhỏ M0 thành 10 mục** có đầu vào/đầu ra/nghiệm thu/phụ thuộc; đội duyệt tối thiểu 2 chuyên gia côn trùng + 2 thực vật + biên tập + steward/auditor; làn nhanh 3 ngày làm việc, làn sâu 7 ngày, khiếu nại tọa độ nhạy cảm 24 giờ.
- **Quyết định đã chốt:** Ly Ly tự chọn phương án tốt nhất, chủ thể anh Trí, Jetson Orin Nano 8GB, ngân sách API 1 triệu đồng/tháng, training Kaggle/Colab 200 CU/tháng, ADR mặc định thành chính thức, kiểm kê DB chỉ đọc không sửa DB gốc.
- **Còn cần người chốt:** giấy phép mã fork (đề xuất MIT), mở dataset GBIF/Hugging Face ở M5, luật sư rà soát điều khoản.

## I.11. Trạng thái triển khai tới 19/12/2026

- **Phân tích & Backend (mốc 17/12):** hoàn tất docs 01–24 ở fork; kiểm kê DB M0 chỉ đọc (`PostgreSQL 16.16`, `PostGIS 3.7.0`, ~`203,8 MB`; `public` 86 bảng/view, `kg` 12, `kanban` 2; `Taxon 4.157`, `Species 1.310`, `Occurrence 9.001` mới 7 đã duyệt, `Media 1.887`); đã sửa lỗi `IsPrimary` kèm 3 test C#; cổng tự động giấy phép/tọa độ (8 test) và khai phá dữ liệu (14 test) đạt; Next.js prototype build 16 trang tĩnh đạt.
- **Siêu Frontend HTML (`wiki-dbscl-html-demo` — Omni-Upgrade 3.0 & Production Spec):**
  - Hợp nhất thành **189 tệp HTML** (**115 Siêu Trang hoạt động** trong `WIKI_MANIFEST.Pages` chia theo **5 Plane / 10 Nhóm / 3 Nấc (70 / 29 / 15)** + **55 trang chuyển hướng tương thích** trong `WIKI_MANIFEST.Redirects`).
  - Toàn bộ CSS tuân thủ tuyệt đối **Palette 9 màu bất biến**, bộ JS lõi gồm `data.js`, `scale-engine.js` (`window.WIKI_SCALE`), `wiki-store.js`, `roles.js`, `manifest.js`, `rbac-shell.js`, `omni-studio.js`, `ask-studio.js`, `dataset-download.js`, `illustrations.js`, `mekong-map.js`, `mekong-paths.js`.
  - Chuẩn hóa **hệ 41 vai trò 2 nhánh** (`USER` 29 + `SYSTEM` 12) với **5 bậc quyền nền (`88 / 97 / 103 / 113 / 114`)**, phân nhóm 5 Plane trong Mega Menu, `Ctrl+K` và Ma trận RBAC `pages/rbac-matrix.html`.
  - Mở rộng gấp 2–4× dữ liệu ĐBSCL, bổ sung đầy đủ metadata DwC/IUCN/DOI/`unit2026` cho 36 loài và nâng cấp 12 Super-Hub Mode Switcher cùng **7 Flagship 3.0**.
  - Sửa ổn định kích thước `#map-stage` SVG bản đồ ĐBSCL 2026 giữ chuẩn **100%** không nhảy sai số; tích hợp `#dataset-download` trong `pages/data.html#tab-download`.
  - Hoàn thiện **`pages/ask.html` → Ask Studio** (chatbox đa phương thức `#ask-workspace`, nhánh `biosphere-rag` / `yolo-vision` / `ipm-advisor`, camera/video trích xuất Keyframes không nhúng Data URI nội tuyến, RAG `[1][2]`, diễn đàn cộng đồng).
  - Hoàn thiện **Kiến trúc Siêu Responsive 3 tầng** và bộ kiểm định **`tools/check_50_screens.py`** bao phủ **50 thể loại màn hình** (`240×240` Smartwatch → `7680×4320` 8K UHD, Ultrawide 32:9, Foldable, Vertical Kiosk, Cinema 2.39:1).
- **M0 còn lại:** role `inventory_ro`, baseline schema `0001` + checksum từng bảng, audit giấy phép SPDX, cột tầng nhạy cảm trên `Occurrence`/`Species`, spike OIDC, outbox/DLQ, diễn tập backup/restore.
- **Kế hoạch M0–M5:** M0 nền móng → M1 đọc công khai + siêu dữ liệu tối thiểu → M2 đóng góp/duyệt → M3 AI → M4 khai phá dữ liệu lớn → M5 hoàn thiện ĐBSCL & diễn tập bàn giao viện.
- **Server 2:** triển khai Docker / `.NET 10` / `Postgres+PostGIS` qua Tailscale trước, giữ nguyên dữ liệu hiện có, không xóa gì khi chưa duyệt riêng.

---

# PHẦN II — ĐẶC TẢ GUI CHI TIẾT (CẬP NHẬT 19/12/2026)

## II.0. Nguồn chứng cứ đã kiểm chứng

| Nguồn | Quy mô & Nội dung đã kiểm chứng |
|---|---|
| Demo Siêu Frontend `wiki-dbscl-html-demo` (nhánh `feat/wiki-168-pages-2026`) | **`index.html` + 168 tệp trong `pages/` = 189 tệp HTML** (**115 Siêu Trang hoạt động** + **55 trang chuyển hướng tương thích**), **`22` tệp CSS**, **`32` tệp JS** (bao gồm `js/scale-engine.js`, `js/omni-studio.js`), **`7` tài liệu `docs/*.md`** |
| Repo gốc `MinhTriTM/wiki_insect_plant_SongCuuLong-A` (`src/Kb.Web/`, Repo A — ASP.NET Core MVC `.NET 10`) | 81 file `.cshtml`, 50 file controller (kể cả partial), 45 file Models, 39 CSS, 34 JS, `AuthConstants.cs` (9 role gốc: 7 người + 2 máy), 28 theme Atlas |
| Repo B (ASP.NET Web Forms `.NET Framework 4.8.1`) | Bản đồ port trong `docs/PORT-TO-NET481.md` (`Site.Master`, `Default.aspx`, `Species/Details.aspx`, `Analytics/Map.aspx` ngoài `UpdatePanel`) |
| Prototype Next.js (`wiki-clean-arch-prototype/frontend`) | Next.js 15 + React 19 + TypeScript + Tailwind 4; route tiếng Việt không dấu (`/`, `/kham-pha`, `/loai/[id]`), build 16 trang tĩnh |
| Trang live `https://wiki-dbscl.davucinst.me` | Đã ghi nhận các điểm lệch cần sửa khi port (trùng `/` và `/Home/Explore`, facet mã thô, nhãn trạng thái viết dính không dấu cách, route cần đăng nhập chưa báo trước trên menu) |

---

## II.1. Kiến trúc Khung Multi-Plane & Autonomous (5 Plane / 10 Nhóm · 115 Siêu Trang + 55 redirect)

> **Cập nhật 20/12/2026 (Omni-Upgrade 3.0):** Đã hợp nhất **10 cụm trang phân mảnh (-35 trang thừa → 55 trang redirect tương thích về 115 Siêu Trang, 0 link gãy)**, triển khai **Omni-Shell 3.0** (`css/omni-studio.css` + `js/omni-studio.js` tự nạp cho 100% 114/114 trang: Multi-Plane Context Bar, Feature Flags & Self-Healing Control Drawer, `Ctrl+K` lọc 5 Plane, Super-Hub Mode Switcher) và hoàn thiện **7 Flagship 3.0 phủ kín 5 Plane**: `index.html` (Hybrid 00×05), `pages/explore.html` (Discovery 3.0), `pages/taxonomy.html` (Taxonomy Studio 3.0), `pages/ask.html` (2 nhánh `ChatBot`/`Diễn đàn`), `pages/atlas.html` (Multi-Plane 5 tầng), `pages/portal.html` (Autonomous Control Console 3.0), `pages/system-status.html` (AIOps Chaos & Self-Healing Lab 3.0).

### II.1.1. Sơ đồ kiến trúc khung (Multi-Plane & Autonomous)

```mermaid
flowchart TB
    subgraph Users["1. External / User Layer"]
        U["User / Merchant / Partner"]
    end

    subgraph Sec["2. Security & Governance Plane"]
        GW["API Gateway & Zero-Trust Auth"]
        POL["Policy Engine (ABAC / ReBAC)"]
        AUD["Immutable Audit Log"]
    end

    subgraph Data["3. Data Plane (Core Business)"]
        SVC["Core Services / Modular Monolith"]
        EVT["Event Bus (Kafka / NATS)"]
        DB["Primary DB + Cache + Read Replica"]
    end

    subgraph Obs["4. Observability & AIOps (Self-Healing)"]
        TEL["Logs / Metrics / Traces"]
        DET["Anomaly Detection & Rules"]
        ACT["Auto-Remediation (Rollback / Failover / Scale)"]
    end

    subgraph Ctrl["5. Control & Platform Plane"]
        ADM["Backoffice / Admin Console"]
        IDP["GitOps / Feature Flags / Canary"]
    end

    U --> GW --> POL --> SVC
    SVC --> DB
    SVC --> EVT
    EVT --> TEL
    SVC --> TEL
    TEL --> DET --> ACT
    ACT -->|"Tự cô lập / Scale / Rollback"| SVC
    Ctrl -->|"Cấu hình / Bật tắt tính năng"| POL
    Ctrl -->|"Triển khai & Điều phối"| SVC
    GW --> AUD
    Ctrl --> AUD
```

### II.1.2. Bốn nguyên tắc thiết kế cốt lõi

- **01. Tách rạch ròi Control Plane và Data Plane:** Khi nghiệp vụ người dùng bị chậm hoặc sập, trang quản trị/giám sát vẫn sống độc lập để xử lý. Không đặt API admin chung cụm với API user.
- **02. Event-Driven làm xương sống:** Mọi hành động quan trọng đẩy qua Event Bus / Outbox để phân tích, cảnh báo và tự chữa lành chỉ nghe lén luồng sự kiện mà không làm chậm luồng chính.
- **03. Policy-as-Code & Zero Trust:** Gom toàn bộ luật phân quyền ABAC/ReBAC (OPA / OpenFGA) về một chỗ thay vì hardcode rải rác; ghi Immutable Audit Log cho mọi thao tác nhạy cảm.
- **04. Contract cho Self-Healing:** Thiết kế sẵn tay cầm tự điều khiển: Health Check chuẩn, Feature Flag tắt nóng trong 1 giây, Circuit Breaker chống sập dây chuyền và Idempotency Key.

### II.1.3. Lộ trình xây 3 nấc thực chiến

| Nấc | Tên giai đoạn | Trọng tâm | Số trang |
|---|---|---|---:|
| **Nấc 1** | **Nấc 1 — Nền móng sạch** | Modular Monolith + Observability — Chia module rõ ràng, tách riêng Backoffice Admin, gắn sẵn OpenTelemetry (Logs/Metrics/Traces) và Feature Flag. | 70 |
| **Nấc 2** | **Nấc 2 — Tách Plane & Tự động hóa** | Event-Driven + GitOps — Đưa Event Bus vào, tách hẳn Control Plane & Security Gateway, áp dụng Canary Release (1% → 10% → 100%) và Auto-scaling. | 29 |
| **Nấc 3** | **Nấc 3 — Tự trị hoàn toàn** | AIOps & Self-Healing — Xây rule tự chữa lành (tự rollback, tự failover), thêm Shadow Traffic kiểm thử ngầm và Chaos Testing định kỳ. | 15 |

### II.1.4. Bản đồ toàn bộ 115 Siêu Trang hoạt động theo 5 Plane & 10 Nhóm

#### 1. External / User Layer · 28 trang (2 nhóm)

##### Cổng Khám phá & Cộng đồng (20 trang)

| Mã | Route | Tiêu đề | Nấc | Quyền tối thiểu |
|---|---|---|---|---|
| `P28` | `pages/community.html` | Cộng đồng & Mạng trạm vùng | Nấc 1 | `guest` |
| `P29` | `pages/events.html` | Sự kiện BioBlitz thực địa | Nấc 1 | `guest` |
| `P30` | `pages/learn.html` | Học tập, Quiz & Thuật ngữ | Nấc 1 | `guest` |
| `P32` | `pages/news.html` | Tin tức mùa vụ & Dịch hại | Nấc 1 | `guest` |
| `P59` | `pages/achievements.html` | Thành tựu & Bảng xếp hạng | Nấc 1 | `guest` |
| `P62` | `pages/gratitude.html` | Trang tri ân cộng đồng | Nấc 1 | `guest` |
| `P65` | `pages/field-notebook.html` | Sổ tay thực địa Offline | Nấc 1 | `member` |
| `P68` | `pages/editorial.html` | Tòa soạn Tạp chí Mekong | Nấc 1 | `guest` |
| `P69` | `pages/directory.html` | Danh bạ chuyên gia & 13 tỉnh | Nấc 1 | `guest` |
| `P87` | `pages/guide.html` | Hướng dẫn sử dụng | Nấc 1 | `guest` |
| `P95` | `pages/accessibility.html` | Tuyên bố trợ năng | Nấc 1 | `guest` |
| `P103` | `pages/article-detail.html` | Đọc Tạp chí Mekong | Nấc 1 | `guest` |
| `P104` | `pages/field-trips.html` | Chuyến khảo sát | Nấc 1 | `guest` |
| `P112` | `pages/event-detail.html` | Chi tiết sự kiện | Nấc 1 | `guest` |
| `P113` | `pages/expert-profile.html` | Hồ sơ chuyên gia | Nấc 1 | `guest` |
| `P128` | `pages/folk-knowledge.html` | Tri thức bản địa & tên gọi cộng đồng | Nấc 1 | `guest` |
| `P145` | `pages/citizen-missions.html` | Nhiệm vụ Khoa học Công dân | Nấc 1 | `guest` |
| `P148` | `pages/research-grants.html` | Quỹ Tài trợ & Học bổng Sinh quyển | Nấc 1 | `guest` |
| `P150` | `pages/school-curriculum.html` | Giáo án Sinh học STEM ĐBSCL | Nấc 1 | `guest` |
| `P152` | `pages/specimen-exchange.html` | Sàn Trao đổi Tiêu bản Viện/Trường | Nấc 1 | `guest` |

##### Tài khoản, Hồ sơ & Cá nhân (8 trang)

| Mã | Route | Tiêu đề | Nấc | Quyền tối thiểu |
|---|---|---|---|---|
| `P34` | `pages/contribute.html` | Gửi quan sát thực địa | Nấc 1 | `member` |
| `P35` | `pages/species-edit.html` | Đề xuất chỉnh sửa hồ sơ loài | Nấc 1 | `member` |
| `P37` | `pages/profile.html` | Hồ sơ thành viên & Đóng góp | Nấc 1 | `member` |
| `P38` | `pages/notifications.html` | Trung tâm cảnh báo & Thông báo | Nấc 1 | `member` |
| `P60` | `pages/certificates.html` | Cấp chứng nhận đóng góp | Nấc 1 | `member` |
| `P63` | `pages/collections.html` | Bộ sưu tập & Tìm kiếm đã lưu | Nấc 1 | `guest` |
| `P77` | `pages/account-settings.html` | Cài đặt tài khoản & Riêng tư | Nấc 1 | `member` |
| `P129` | `pages/onboarding.html` | Chào thành viên mới — 3 bước đầu | Nấc 1 | `guest` |

#### 2. Security & Governance Plane · 17 trang (2 nhóm)

##### Zero-Trust Auth & Cổng API (11 trang)

| Mã | Route | Tiêu đề | Nấc | Quyền tối thiểu |
|---|---|---|---|---|
| `P18` | `pages/api-portal.html` | Cổng API & Tài liệu SDK | Nấc 2 | `guest` |
| `P19` | `pages/login.html` | Đăng nhập tài khoản | Nấc 2 | `guest` |
| `P22` | `pages/register.html` | Đăng ký thành viên | Nấc 2 | `guest` |
| `P25` | `pages/forgot-password.html` | Quên mật khẩu | Nấc 2 | `guest` |
| `P45` | `pages/verify-identity.html` | Xác minh danh tính · Bước 1 | Nấc 2 | `guest` |
| `P72` | `pages/jetson-api-keys.html` | Quản lý khóa Jetson API Key | Nấc 2 | `admin` |
| `P74` | `pages/sso-authorize.html` | Ủy quyền One-Login SSO (OIDC) | Nấc 2 | `guest` |
| `P75` | `pages/sessions-security.html` | Quản lý phiên & Bảo mật 2FA | Nấc 2 | `member` |
| `P134` | `pages/privacy.html` | Chính sách quyền riêng tư | Nấc 2 | `guest` |
| `P135` | `pages/terms.html` | Điều khoản sử dụng | Nấc 2 | `guest` |
| `P158` | `pages/rag-eval-security.html` | Kiểm thử An toàn & Đánh giá RAG | Nấc 3 | `guest` |

##### Policy Engine & Audit Log (6 trang)

| Mã | Route | Tiêu đề | Nấc | Quyền tối thiểu |
|---|---|---|---|---|
| `P40` | `pages/conflict.html` | Xung đột lợi ích & Khiếu nại 24h | Nấc 2 | `expert` |
| `P43` | `pages/audit-log.html` | Nhật ký kiểm toán Audit Log | Nấc 2 | `admin` |
| `P36` | `pages/rbac-matrix.html` | Ma trận phân quyền RBAC + ABAC | Nấc 2 | `director` |
| `P61` | `pages/certificate-verify.html` | Xác minh mã chứng nhận | Nấc 2 | `guest` |
| `P76` | `pages/admin-moderation.html` | Trung tâm điều tiết & Khiếu nại | Nấc 2 | `admin` |
| `P156` | `pages/br-compliance-lab.html` | Phòng Thử nghiệm Luật BR-01..BR-30 | Nấc 2 | `guest` |

#### 3. Data Plane (Core Business) · 45 trang (2 nhóm)

##### Lõi Tri thức Sinh học & Bản đồ (35 trang)

| Mã | Route | Tiêu đề | Nấc | Quyền tối thiểu |
|---|---|---|---|---|
| `P01` | `index.html` | Trang chủ | Nấc 1 | `guest` |
| `P02` | `pages/explore.html` | Danh mục loài | Nấc 1 | `guest` |
| `P03` | `pages/species.html` | Hồ sơ | Nấc 1 | `guest` |
| `P05` | `pages/compare.html` | So sánh loài song song | Nấc 1 | `guest` |
| `P06` | `pages/taxonomy.html` | Cây phân loại học | Nấc 1 | `guest` |
| `P07` | `pages/map.html` | Bản đồ ĐBSCL 2026 | Nấc 1 | `guest` |
| `P08` | `pages/season.html` | Mùa vụ & Lịch sinh học | Nấc 1 | `guest` |
| `P09` | `pages/habitat.html` | Sinh cảnh đặc trưng ĐBSCL | Nấc 1 | `guest` |
| `P10` | `pages/redlist.html` | Sách Đỏ & Bảo tồn IUCN | Nấc 1 | `guest` |
| `P11` | `pages/herbarium.html` | Thư viện Tiêu bản Herbarium | Nấc 1 | `guest` |
| `P12` | `pages/references.html` | Tài liệu & Khóa nhận dạng | Nấc 1 | `guest` |
| `P50` | `pages/knowledge-graph.html` | Đồ thị tri thức sinh học | Nấc 1 | `guest` |
| `P54` | `pages/observations.html` | Nhật ký quan sát thực địa (SD-2) | Nấc 1 | `guest` |
| `P55` | `pages/observation-detail.html` | Chi tiết quan sát & Lưới 5×5 km | Nấc 1 | `guest` |
| `P58` | `pages/herbarium-detail.html` | Chi tiết Tiêu bản Herbarium | Nấc 1 | `guest` |
| `P81` | `pages/diseases.html` | Bệnh lý & biện pháp phòng trừ | Nấc 1 | `guest` |
| `P82` | `pages/plants.html` | Cây trồng & thực vật | Nấc 1 | `guest` |
| `P83` | `pages/ecology-web.html` | Mạng liên kết sinh thái | Nấc 1 | `guest` |
| `P84` | `pages/media-library.html` | Thư viện ảnh mẫu vật | Nấc 1 | `guest` |
| `P91` | `pages/version-history.html` | Lịch sử phiên bản | Nấc 1 | `member` |
| `P96` | `pages/discover.html` | Khám phá theo nhu cầu | Nấc 1 | `guest` |
| `P97` | `pages/advanced-search.html` | Tìm kiếm nâng cao | Nấc 1 | `guest` |
| `P98` | `pages/plant-detail.html` | Hồ sơ cây trồng | Nấc 1 | `guest` |
| `P100` | `pages/disease-detail.html` | Hồ sơ bệnh trên cây | Nấc 1 | `guest` |
| `P102` | `pages/disease-compare.html` | So sánh bệnh trên cây | Nấc 1 | `guest` |
| `P120` | `pages/invasive.html` | Loài xâm lấn cần theo dõi | Nấc 1 | `guest` |
| `P121` | `pages/pollinators.html` | Côn trùng thụ phấn & vườn thân thiện | Nấc 1 | `guest` |
| `P122` | `pages/protected-areas.html` | Khu bảo tồn & vườn quốc gia | Nấc 1 | `guest` |
| `P123` | `pages/dna-barcode.html` | Mã vạch DNA nhận diện loài | Nấc 1 | `guest` |
| `P124` | `pages/sound-library.html` | Thư viện âm thanh đồng ruộng | Nấc 1 | `guest` |
| `P127` | `pages/specimen-qr.html` | Xác minh mẫu vật bằng mã | Nấc 1 | `guest` |
| `P138` | `pages/natural-enemies.html` | Danh lục Thiên địch ruộng lúa | Nấc 1 | `guest` |
| `P139` | `pages/salinity-climate.html` | Xâm nhập mặn, pH & Biến đổi khí hậu | Nấc 1 | `guest` |
| `P143` | `pages/specimen-scanner.html` | Kính hiển vi & Thước đo Tiêu bản | Nấc 1 | `guest` |
| `P144` | `pages/biodiversity-metrics.html` | Chỉ số Đa dạng Sinh học (Shannon/Simpson) | Nấc 1 | `guest` |

##### ChatBot AI, Dataset & Event Bus (10 trang)

| Mã | Route | Tiêu đề | Nấc | Quyền tối thiểu |
|---|---|---|---|---|
| `P14` | `pages/ask.html` | ChatBot AI & Diễn đàn | Nấc 2 | `guest` |
| `P16` | `pages/data.html` | Bộ dữ liệu Darwin Core | Nấc 2 | `guest` |
| `P17` | `pages/mining.html` | Khai phá dữ liệu sinh học | Nấc 2 | `guest` |
| `P85` | `pages/stats-lab.html` | Phòng thống kê sinh học | Nấc 2 | `guest` |
| `P92` | `pages/backbone.html` | Đồng bộ GBIF · COL · WFO | Nấc 2 | `expert` |
| `P114` | `pages/import-data.html` | Nhập dữ liệu | Nấc 2 | `expert` |
| `P136` | `pages/ipm-advisor.html` | Cố vấn Phòng trừ Tổng hợp IPM | Nấc 2 | `guest` |
| `P155` | `pages/schema-explorer.html` | Khám phá 48 Bảng PostgreSQL 16 | Nấc 2 | `guest` |
| `P159` | `pages/etl-pipeline.html` | Đường ống ETL Dữ liệu Mở | Nấc 2 | `guest` |
| `P163` | `pages/webhooks-integrations.html` | Webhook & Tích hợp GBIF / Zalo / Telegram | Nấc 2 | `admin` |

#### 4. Observability & AIOps (Self-Healing) · 13 trang (2 nhóm)

##### Telemetry, Hạ tầng & Cảm biến (6 trang)

| Mã | Route | Tiêu đề | Nấc | Quyền tối thiểu |
|---|---|---|---|---|
| `P31` | `pages/stations.html` | Mạng lưới trạm & Cảm biến | Nấc 3 | `guest` |
| `P42` | `pages/quota-ai.html` | Giám sát AI Quota & Chi phí | Nấc 3 | `admin` |
| `P71` | `pages/jetson-edge.html` | Bảng điều khiển Jetson Edge E1–E10 | Nấc 3 | `guest` |
| `P79` | `pages/system-status.html` | Trạng thái hạ tầng & SLA (.100) | Nấc 3 | `guest` |
| `P117` | `pages/api-logs.html` | Nhật ký API | Nấc 3 | `admin` |
| `P157` | `pages/ai-benchmark.html` | Benchmark YOLOv12-Insect20 (EXP-002/003) | Nấc 3 | `guest` |

##### Cảnh báo Bất thường & Tự chữa lành (7 trang)

| Mã | Route | Tiêu đề | Nấc | Quyền tối thiểu |
|---|---|---|---|---|
| `S01` | `pages/403.html` | 403 · Không có quyền tải trang | Nấc 3 | `guest` |
| `S02` | `pages/404.html` | 404 · Không tìm thấy trang | Nấc 3 | `guest` |
| `S03` | `pages/offline.html` | Ngoại tuyến thực địa (PWA) | Nấc 3 | `guest` |
| `S04` | `pages/500.html` | 500 · Lỗi hệ thống | Nấc 3 | `guest` |
| `P130` | `pages/alerts.html` | Cảnh báo dịch hại theo mùa vụ | Nấc 3 | `guest` |
| `P132` | `pages/data-quality.html` | Chất lượng dữ liệu trong kho | Nấc 3 | `expert` |
| `P133` | `pages/backup.html` | Sao lưu & khôi phục | Nấc 3 | `admin` |

#### 5. Control & Platform Plane · 11 trang (2 nhóm)

##### Backoffice, Kiểm duyệt & Quản trị (7 trang)

| Mã | Route | Tiêu đề | Nấc | Quyền tối thiểu |
|---|---|---|---|---|
| `P13` | `pages/atlas.html` | Sơ đồ Atlas hệ thống | Nấc 1 | `guest` |
| `P39` | `pages/review.html` | Kiểm duyệt 4 mắt (BR-06) | Nấc 1 | `expert` |
| `P33` | `pages/institute.html` | Cổng Viện Nghiên cứu | Nấc 1 | `guest` |
| `P41` | `pages/portal.html` | Bảng điều khiển Quản trị | Nấc 1 | `admin` |
| `P90` | `pages/admin-users.html` | Quản trị người dùng | Nấc 1 | `admin` |
| `P118` | `pages/scheduled-reports.html` | Lịch báo cáo | Nấc 1 | `admin` |
| `P154` | `pages/impact-report.html` | Báo cáo Tác động Thường niên | Nấc 1 | `guest` |

##### Platform, GitOps & Phát hành (4 trang)

| Mã | Route | Tiêu đề | Nấc | Quyền tối thiểu |
|---|---|---|---|---|
| `P78` | `pages/themes-studio.html` | Themes & Accessibility Studio | Nấc 2 | `guest` |
| `P94` | `pages/changelog.html` | Nhật ký cập nhật | Nấc 2 | `guest` |
| `P126` | `pages/model-versions.html` | Phiên bản mô hình & ánh xạ nhãn | Nấc 3 | `expert` |
| `P164` | `pages/thesis-showcase.html` | Trình diễn Khóa luận & Bảo vệ IN4211 | Nấc 2 | `guest` |

### II.1.5. Danh mục 55 trang chuyển hướng tương thích (`WIKI_MANIFEST.Redirects`)

Toàn bộ 55 trang đã hợp nhất vào 10 cụm Super-Hub hoặc Siêu Trang chuẩn đều giữ tệp HTML redirect (meta refresh + JS) để bảo toàn liên kết cũ, đồng thời mọi liên kết nội bộ trên 115 Siêu Trang trỏ trực tiếp tới trang đích (kèm `#hash`):

- **20 trang hợp nhất nền (giai đoạn đầu):** `P04 species-360` → `P03`; `P51 species-ecology` → `P03#sec-ecology`; `P52 species-lifestage` → `P03#sec-lifecycle`; `P53 taxonomic-backbone` → `P92`; `P56 media-gallery` → `P84`; `P57 dataset-builder` → `P16`; `P70 chatbot-rag` → `P14`; `P73 documents` → `P12`; `P80 about-sitemap` → `P13`; `P86 glossary` → `P30`; `P131 multi-approve` → `P39`; `P137 rice-calendar` → `P08`; `P142 pest-outbreak-radar` → `P130`; `P146 field-expeditions` → `P104`; `P149 farmer-portal` → `P136`; `P151 leaderboard-seasons` → `P59`; `P153 mentor-network` → `P69`; `P160 api-sandbox` → `P18`; `P161 data-quality-audit` → `P132`; `P162 storage-cdn` → `P133`.
- **35 trang hợp nhất vào 10 cụm Super-Hub (Omni-Upgrade 3.0):**
  - *Cụm 1 (`P14 ask.html`):* `P15 identify` (`#vision`), `P147 peer-discussion` (`#forum`).
  - *Cụm 2 (`P06 taxonomy.html`):* `P49 genealogy` (`#cladogram`), `P140 dichotomous-key` (`#key`), `P125 synonyms` (`#explorer`).
  - *Cụm 3 (`P07 map.html`):* `P141 province-atlas` (`#atlas-main`).
  - *Cụm 4 (`P30 learn.html`):* `P66 game` (`#tab-game`), `P67 quiz-1000` (`#tab-quiz-1000`), `P107 learning-paths` (`#tab-paths`), `P108 flashcards` (`#tab-flashcards`), `P109 practice-review` (`#tab-review`).
  - *Cụm 5 (`P104 field-trips.html`):* `P105 trip-planner` (`#tab-planner`), `P106 field-checklist` (`#tab-checklist`).
  - *Cụm 6 (`P63 collections.html`):* `P64 watchlist` (`#tab-watchlist`), `P110 collection-detail` (`#tab-detail`), `P111 saved-searches` (`#tab-searches`).
  - *Cụm 7 (`P35 species-edit.html`):* `P99 plant-edit` (`#tab-plant`), `P101 disease-edit` (`#tab-disease`), `P93 taxon-edit` (`#tab-taxon`).
  - *Cụm 8 (4 cổng Auth):* `P20 login-email-otp`, `P21 login-phone-otp` → `P19`; `P23 register-email-otp`, `P24 register-phone-otp` → `P22`; `P26 forgot-email-otp`, `P27 forgot-phone-otp`, `P44 forgot-sent` → `P25`; `P46 verify-identity-step2`, `P47 verify-identity-step3`, `P48 verify-otp` → `P45`.
  - *Cụm 9 (`P16 data.html` & `P114 import-data.html`):* `P116 dataset-detail` → `P16#tab-detail`; `P165 dataset-download` → `P16#tab-download`; `P115 import-history` → `P114#tab-history`.
  - *Cụm 10 (`P39 review.html` & `P118 scheduled-reports.html`):* `P88 feedback-queue` → `P39#tab-feedback`; `P89 image-review` → `P39#tab-image-review`; `P119 report-detail` → `P118#tab-report-detail`.

## II.2. Phân quyền RBAC + ABAC 5 bảng & Hệ 41 Vai trò

### II.2.1. Năm bậc quyền cốt lõi (tương thích ngược tuyệt đối với `WIKI_MANIFEST.RolePages`)

| Bậc quyền (`id`) | Level | Trang được phép | Bị khóa | Quy định ABAC & Bảo vệ tọa độ |
|---|---:|---:|---:|---|
| `guest` | 0 | **88/114** | 26 | Chỉ xem `"Đã duyệt"` (mã nội bộ `DaDuyet`, `BR-02`); làm mờ tọa độ lưới **5×5 km** (`0.045°`) với loài IUCN `VU/EN/CR` |
| `member` | 1 | **97/114** | 17 | Gửi quan sát nháp, sổ tay thực địa, chứng nhận, xuất DwC-A cơ bản; chưa duyệt bài người khác |
| `expert` | 2 | **103/114** | 11 | Kiểm duyệt 4 mắt (`BR-06`), COI, Backbone `C17`, xem WGS84 gốc trong phạm vi ABAC được giao |
| `admin` | 3 | **113/114** | 1 | Quản trị vận hành, AI Quota, Audit Log, API Keys Jetson, điều tiết; khóa mặc định duy nhất `P36` |
| `director` | 4 | **114/114** | 0 | Toàn quyền và bật/tắt trực tiếp `RolePages` & `PageFunctions` tại `pages/rbac-matrix.html` (vẫn bị chặn tự duyệt `BR-06`) |

> **Lưu ý bảo mật:** Chuyển vai trò trong HTML demo chỉ lưu `localStorage` để xem trước UI. Khi port sang `.NET 10`, `Web Forms 4.8.1` hoặc `Next.js`, toàn bộ kiểm quyền phải thực thi ở server/policy (`HttpOnly cookie` + `OIDC PKCE`), tuyệt đối không tin phía trình duyệt.

### II.2.2. Danh mục đầy đủ 41 vai trò chi tiết (`js/roles.js` — `ROLE_CATALOG`)

#### Nhóm role `USER` — Mọi role là con người (29 vai trò · 6 phân nhóm)

| Phân nhóm | Mã Persona (`id`) | Tên hiển thị | Bậc nền (`baseTier`) | Phạm vi / Mô tả |
|---|---|---|---|---|
| Người dùng công cộng | `guest` | **Khách** | `guest` | Tra cứu công khai, bản đồ tự làm mờ 5×5 km với loài nhạy cảm. |
| Người dùng công cộng | `member` | **Thành viên** | `member` | Đóng góp quan sát, lưu bộ sưu tập, theo dõi loài. |
| Cộng đồng & giáo dục | `field_contributor` | **Cộng tác viên đóng góp** | `member` | Ghi nhận mẫu thực địa theo trạm/vùng ABAC. |
| Cộng đồng & giáo dục | `student` | **Học sinh/sinh viên** | `member` | Học tập, thực hành STEM, gửi quan sát có hướng dẫn. |
| Cộng đồng & giáo dục | `teacher_coord` | **Giáo viên/điều phối trường** | `member` | Điều phối lớp học, xác nhận hoạt động ngoại khóa. |
| Cộng đồng & giáo dục | `community_verifier` | **Người xác minh cộng đồng** | `member` | Đề xuất định danh sơ bộ, gắn cờ sai lệch, không duyệt xuất bản. |
| Chuyên gia & biên tập | `entomologist` | **Chuyên gia côn trùng** | `expert` | Thẩm định 4 mắt nhóm Côn trùng & Chân khớp (ABAC nhóm loài). |
| Chuyên gia & biên tập | `botanist` | **Chuyên gia thực vật** | `expert` | Thẩm định 4 mắt Thực vật & Tiêu bản Herbarium. |
| Chuyên gia & biên tập | `pest_ipm_expert` | **Chuyên gia bệnh/hại/thiên địch** | `expert` | Thẩm định chuỗi cây trồng – bệnh hại – thiên địch & phác đồ IPM. |
| Chuyên gia & biên tập | `science_editor` | **Biên tập khoa học** | `expert` | Chuẩn hóa hồ sơ loài, thuật ngữ, trích dẫn DOI & Tạp chí Mekong. |
| Chuyên gia & biên tập | `taxonomy_curator` | **Quản trị phân loại** | `expert` | Quản trị cây phân loại 7 bậc, đồng danh & đối chiếu Backbone GBIF/COL/WFO. |
| Điều hành viện nghiên cứu | `director` | **Viện trưởng** | `director` | Chủ thể vận hành tối cao, toàn quyền 115 Siêu Trang & cấu hình Ma trận RBAC/ABAC. |
| Điều hành viện nghiên cứu | `science_council` | **Hội đồng khoa học** | `expert` | Phê chuẩn tiêu chuẩn dữ liệu, định hướng khoa học & khai báo COI. |
| Điều hành viện nghiên cứu | `ethics_council` | **Hội đồng đạo đức dữ liệu** | `admin` | Quyết định chính sách ẩn tọa độ Sách Đỏ, xử lý xung đột lợi ích & khiếu nại 24h. |
| Điều hành viện nghiên cứu | `research_head` | **Trưởng phòng nghiên cứu** | `expert` | Điều phối chuyên môn theo phòng nhóm loài & kiểm soát chất lượng hồ sơ. |
| Điều hành viện nghiên cứu | `station_head` | **Trưởng trạm vùng** | `expert` | Điều phối mạng trạm quan trắc địa phương ĐBSCL & BioBlitz. |
| Điều hành viện nghiên cứu | `independent_auditor` | **Kiểm toán độc lập** | `admin` | Kiểm tra độc lập Audit Log bất biến, tuân thủ quy trình 4 mắt (chỉ đọc kiểm toán). |
| Dữ liệu, siêu dữ liệu & an toàn | `data_admin` | **Quản trị dữ liệu** | `admin` | Quản lý kho dữ liệu sinh học, chất lượng bản ghi & phiên bản phát hành. |
| Dữ liệu, siêu dữ liệu & an toàn | `data_steward` | **Data Steward** | `admin` | Quản trị vòng đời dữ liệu, provenance, giấy phép CC & xuất bản Darwin Core/GBIF. |
| Dữ liệu, siêu dữ liệu & an toàn | `metadata_analyst` | **Phân tích siêu dữ liệu** | `admin` | Thống kê sinh học, phân tích xu hướng mùa vụ & báo cáo vận hành. |
| Dữ liệu, siêu dữ liệu & an toàn | `privacy_officer` | **Privacy Officer** | `admin` | Bảo vệ dữ liệu cá nhân, ẩn danh hóa, xử lý yêu cầu quyền riêng tư. |
| Dữ liệu, siêu dữ liệu & an toàn | `security_officer` | **Security Officer** | `admin` | Giám sát an toàn phiên, khóa API, sự cố bảo mật & bảo vệ tọa độ nhạy cảm. |
| Dữ liệu, siêu dữ liệu & an toàn | `admin` | **Quản trị hệ thống** | `admin` | Quản lý tài khoản, cấu hình hạ tầng, sao lưu & khôi phục. |
| Dữ liệu, siêu dữ liệu & an toàn | `ai_operator` | **AI Operator** | `admin` | Vận hành mô hình YOLOv12/Jetson, định tuyến AI Quota & đánh giá an toàn RAG. |
| Dữ liệu, siêu dữ liệu & an toàn | `moderator` | **Moderator** | `admin` | Điều tiết cộng đồng, xử lý báo lỗi/vi phạm & gỡ chặn rate-limit. |
| Đối tác | `partner_school_inst` | **Trường/viện** | `expert` | Hợp tác nghiên cứu, trao đổi tiêu bản Herbarium & đào tạo sinh viên. |
| Đối tác | `partner_agency_reserve` | **Cơ quan/khu bảo tồn** | `expert` | Sở ngành, Vườn quốc gia, Khu bảo tồn thiên nhiên ĐBSCL. |
| Đối tác | `partner_international` | **Tổ chức quốc tế** | `member` | Liên thông dữ liệu mở chuẩn quốc tế (GBIF, IUCN, FAO, WWF). |
| Đối tác | `partner_sponsor` | **Nhà tài trợ** | `member` | Theo dõi báo cáo tác động sinh thái & học bổng, không can thiệp kiểm duyệt. |

#### Nhóm role `SYSTEM` — Mọi role là máy/hệ thống (12 vai trò · 3 phân nhóm)

| Phân nhóm | Mã Persona (`id`) | Tên hiển thị | Bậc nền (`baseTier`) | Phạm vi / Mô tả |
|---|---|---|---|---|
| AI xử lý | `sys_ai_vision` | **AI nhận diện** | `admin` | Suy luận YOLOv12/Jetson đề xuất top-N loài & độ tin cậy, không tự duyệt. |
| AI xử lý | `sys_ai_precheck` | **AI kiểm duyệt sơ bộ** | `admin` | Phát hiện ảnh mờ/trùng, thiếu nguồn hoặc tọa độ bất thường trước khi vào hàng đợi 4 mắt. |
| AI xử lý | `sys_ai_rag` | **RAG hỏi đáp** | `admin` | Truy xuất tri thức đã duyệt và trả lời tiếng Việt bắt buộc kèm trích dẫn nguồn (BR-28). |
| AI xử lý | `sys_ai_mining` | **Khai phá dữ liệu** | `admin` | Phân cụm sinh thái, tìm luật kết hợp cây – sâu – thiên địch theo mùa nước. |
| AI xử lý | `sys_ai_router` | **Router AI** | `admin` | Định tuyến thông minh Edge/Cloud, kiểm soát trần ngân sách & bộ nhớ đệm. |
| Tự động hóa vận hành | `sys_queue_worker` | **Worker hàng đợi** | `admin` | Xử lý tác vụ nền bất đồng bộ (nén ảnh, đóng gói ZIP dataset, tạo thumbnail). |
| Tự động hóa vận hành | `sys_gbif_sync` | **Đồng bộ dataset/GBIF** | `admin` | Đối chiếu định kỳ danh pháp GBIF/COL/WFO, chỉ cảnh báo lệch chuẩn, không tự ghi đè. |
| Tự động hóa vận hành | `sys_auto_notify` | **Thông báo tự động** | `admin` | Phát cảnh báo dịch hại mùa vụ, kết quả duyệt 4 mắt & webhook Zalo/Telegram. |
| Tự động hóa vận hành | `sys_auto_backup` | **Sao lưu tự động** | `admin` | Chụp bản sao lưu PostgreSQL/SeaweedFS định kỳ và kiểm chứng khôi phục thử. |
| Giám sát & bảo vệ | `sys_health_monitor` | **Giám sát hệ thống** | `admin` | Thu thập chỉ số SLA, độ trễ DB/Sidecar, FPS và nhiệt độ trạm Jetson Edge. |
| Giám sát & bảo vệ | `sys_anomaly_detector` | **Phát hiện bất thường** | `admin` | Phát hiện quét tọa độ Sách Đỏ, vượt rate-limit, prompt injection và tự kích hoạt bảo vệ. |
| Giám sát & bảo vệ | `sys_integrity_guard` | **Kiểm tra toàn vẹn dữ liệu** | `admin` | Đối soát mã băm SHA-256 ảnh mẫu, chữ ký chuỗi Audit Log và ràng buộc khóa ngoại. |


### II.2.3. 17 mã quyền chức năng chi tiết (`WIKI_MANIFEST.PageFunctions`)

| Mã quyền (`PageFunctions`) | Mô tả năng lực |
|---|---|
| `F_VIEW_EXACT_GPS` | Hiển thị tọa độ gốc không làm mờ 5×5 km đối với loài thuộc Sách Đỏ IUCN (VU/EN/CR). |
| `F_SUBMIT_OBSERVATION` | Tạo bản ghi quan sát kèm ảnh và tọa độ gửi vào hàng đợi kiểm duyệt 4 mắt. |
| `F_EDIT_SPECIES` | Chỉnh sửa mô tả hình thái, sinh thái và bổ sung trích dẫn DOI dạng nháp. |
| `F_APPROVE_4EYES` | Xác nhận xuất bản công khai (BR-02) hoặc từ chối kèm lý do bắt buộc. |
| `F_RESOLVE_CONFLICT` | Chốt phương án giải quyết tranh chấp định danh hoặc ẩn khẩn cấp tọa độ. |
| `F_EXPORT_DWC` | Tải bộ dữ liệu chuẩn GBIF kèm metadata nguồn gốc provenance và giấy phép CC. |
| `F_MANAGE_QUOTA` | Cấu hình ngưỡng 50/80/95% ngân sách API và ưu tiên nhánh YOLO Jetson local. |
| `F_EXPORT_AUDIT` | Kết xuất lịch sử phân quyền và kiểm duyệt phục vụ kiểm toán độc lập. |
| `F_TOGGLE_RBAC` | Thay đổi quyền truy cập từng trang và chức năng theo thời gian thực. |
| `F_GRANT_ROLE` | Phê duyệt nâng hạng chuyên gia theo vùng ĐBSCL, nhóm loài và hạn ủy quyền. |
| `F_RECORD_BACKBONE` | Lưu trạng thái đối chiếu GBIF/COL/WFO và thực hiện MoveToGenus kèm kiểm tra 4 mắt. |
| `F_UPLOAD_MEDIA` | Gửi metadata ảnh giải phẫu, âm thanh hoặc mô hình 3D vào hàng đợi duyệt. |
| `F_ISSUE_CERTIFICATE` | Sinh mã chứng nhận đóng góp và thu hồi mã cũ trong một giao dịch. |
| `F_SYNC_NOTEBOOK` | Đẩy ghi chú ngoại tuyến lên /api/v1/notebook theo hạn mức 50 bản/ngày. |
| `F_ROTATE_JETSON_KEY` | Quản trị khóa kb_live_... (SHA-256 + salt, scope metadata:read, 60 req/phút). |
| `F_MODERATE_BAN` | Xử lý hàng đợi rate-limit ban và ghi nhận AuditLog bất biến. |
| `F_MANAGE_INFRA` | Xem chi tiết cấu hình server .100 PostgreSQL 16, SeaweedFS S3 và RAG Sidecar. |

---

## II.3. Hợp đồng Design System 9 màu, 5 UI Skills, `WIKI_STORE`, `WIKI_ICONS` & Dữ liệu ĐBSCL

### II.3.1. Palette 9 màu bất biến (`tools/check.py` kiểm tra tự động)

Mọi tệp trong `css/*.css`, cấu hình `#tailwind-config` inline và ngay cả `biosphere-wiki-gui-spec.html` **chỉ được dùng đúng 9 mã HEX**:

| Vai trò màu | Mã HEX | Ứng dụng chuẩn |
|---|---|---|
| `primary-strong` | `#0D6847` | Tiêu đề nhấn, CTA chính hover, header bảng đậm, điểm nhấn sáng/tối |
| `primary` | `#188058` | Màu thương hiệu Biosphere Wiki ĐBSCL, nút chính, trạng thái active |
| `accent` | `#52A882` | Điểm nhấn viền, focus ring, primary ở Dark Mode, đồ thị sinh thái |
| `ink` | `#161B19` | Chữ chính (Light Mode) / Nền sâu nhất (Dark Mode) |
| `muted` | `#5A635E` | Chữ phụ, chú thích, nhãn thứ cấp |
| `bg` / `surface` | `#FAF6ED` | Nền giấy ấm (Editorial Parchment — Light Mode) |
| `surface-card` | `#FFFFFF` | Nền thẻ, modal, dropdown (Light Mode) / Chữ trắng trên nền đậm |
| `border` / `outline` | `#E5DFD2` | Viền card, đường phân tách bảng |
| `error` / `danger` | `#C94040` | Cảnh báo lỗi, IUCN nguy cấp, hành động thu hồi/khóa |

Mọi sắc độ trung gian và **Dark Mode 3 tầng** phải dẫn xuất bằng `color-mix(in srgb, ...)` và CSS custom properties, **không tự thêm hex thứ 10**.

### II.3.2. Bộ 5 UI Skills & Hệ Typography

- **`taste-skill` & `impeccable`:** Layout editorial kết hợp Bento Grid 12 cột (`Lead + Supporting`), tránh card lồng card rập khuôn; thang khoảng cách bội số `4px`/`8px`; số liệu `tabular-nums`; tên khoa học Latin *italic*.
- **`emil-design-eng` & `ui-skills`:** Vi tương tác `< 300ms` (`cubic-bezier(0.16, 1, 0.3, 1)`), nhấn `scale(0.97)`, spotlight hover `--mx/--my`, chỉ animate `transform`/`opacity`, tôn trọng `prefers-reduced-motion`.
- **`web-design-guidelines`:** Skip link `#main-content`, focus ring rõ, vùng chạm `>= 44px`, DOM động dựng bằng `createElement`/`textContent` chống XSS.
- **Typography:** `Newsreader` (Display/Headline biên tập), `Be Vietnam Pro` (UI/Body tiếng Việt chuẩn dấu), `JetBrains Mono` (mã phân loại, JSON, tọa độ, DOI).

### II.3.3. Lõi State liên trang (`js/wiki-store.js` — `window.WIKI_STORE`)

- Lưu tại `localStorage['wiki_dbscl_store_v3']`; tự phát `CustomEvent('wiki:storechange')` và tương thích `CustomEvent('wiki:rolechange')`.
- **Luồng E2E thật trong trình duyệt:**
  1. `P34 contribute.html` → nộp quan sát nháp (`Nhap`) hoặc gửi duyệt 4 mắt (`ChoDuyet1`) → `BR-02` ẩn với `guest`.
  2. `P39 review.html` → thực thi **`BR-06`** (chặn tự duyệt nếu trùng `userId` hoặc trùng vòng 1–2) → chuyển `ChoDuyet1 → ChoDuyet2 → DaDuyet` → cộng `+10đ` idempotent vào `pointLedger` → ghi `AuditLog` & `Notification`.
  3. `P54 observations.html` / `P55 observation-detail.html` / `P159 etl-pipeline.html` → tự làm mờ tọa độ lưới **5×5 km** cho loài IUCN `VU/EN/CR` khi vai trò là `guest`/`member`.
  4. `P02` → `P64 watchlist.html` (tối đa 50 loài); `P03` → `P65 field-notebook.html`; `P72`/`P75`/`P76`/`P77` → quản trị API key Jetson, phiên, ban/gỡ ban, `AchievementsPublic` đều ghi `AuditLog`.

### II.3.4. Đồ họa Vector Khoa học (`js/illustrations.js`) & Quy mô Dữ liệu (`js/data.js`)

- **`window.WIKI_ICONS` (25 icon SVG, zero emoji thô):** `insect`, `plant`, `fungus`, `enemy`, `flame`, `microscope`, `shield`, `jetson`, `award`, `compass`, `leaf`, `droplet`, `mapPin`, `book`, `database`, `lock`, `check`, `alert`, `sparkles`, `radar`, `dna`, `camera`, `chart`, `users`, `search`.
- **`window.WIKI_ART`:** Bản đồ Vector 13 tỉnh ĐBSCL (`mountInteractiveMekongMap`), Heatmap xâm nhập mặn 13×12 (`heatmapSVG`), Radar dịch hại (`radarSVG`), Ma trận nhầm lẫn YOLOv12 (`confusionMatrixSVG`), Đồ thị tri thức (`knowledgeGraphSVG`), Cây phát sinh (`phylogenyTreeSVG`), Ấn chứng nhận (`certificateSealSVG`).
- **Quy mô dữ liệu mẫu xác thực trong `js/data.js`:**

| Namespace | Số lượng | Nội dung chính |
|---|---:|---|
| `WIKI_SPECIES` | **36** | Hồ sơ loài ĐBSCL (đã mở rộng dữ liệu 2–4× trên các trang trụ cột) |
| `WIKI_PROVINCES` | **13** | 13 tỉnh ĐBSCL kèm ánh xạ 5 đơn vị NQ 202/2025 (`BR-18`) |
| `WIKI_OBSERVATIONS` | **24** | Bản ghi quan sát thực địa SD-2 (kèm tọa độ & trạng thái duyệt) |
| `WIKI_MEDIA` / `WIKI_HERBARIUM` | **18 / 10** | Thư viện ảnh mẫu vật & tiêu bản ép khô Herbarium |
| `WIKI_QUIZ_BANK` / `WIKI_EDITORIAL` | **30 / 10** | Câu hỏi trắc nghiệm mẫu & bài viết Tạp chí Mekong |
| `WIKI_EXPERTS` / `WIKI_DOCUMENTS` | **12 / 14** | Hồ sơ chuyên gia & tài liệu khoa học DOI |
| `WIKI_RAG_KB` / `WIKI_RAG_EVAL` | **14 / 4** | Kho tri thức RAG trích dẫn & bộ đánh giá an toàn RAG |
| `WIKI_SCHEMA_TABLES` / `WIKI_BR_RULES` | **48 / 30** | 48 bảng PostgreSQL 16 (nhóm A–I + `UserRole`) & 30 luật nghiệp vụ `BR-01..BR-30` |
| `WIKI_PROTECTED_AREAS` / `WIKI_NATURAL_ENEMIES` | **7 / 12** | 7 VQG/KBT ĐBSCL & 12 loài thiên địch ruộng lúa |
| `WIKI_IPM_PROTOCOLS` / `WIKI_RICE_CALENDAR` | **10 / 3** | 10 phác đồ IPM cây ký chủ & lịch 3 vụ lúa ĐBSCL |
| `WIKI_ETL_PIPELINE` / `WIKI_YOLO_BENCHMARK` | **5 bước / 6 mục** | Đường ống ETL 5×5 km & Benchmark EXP-002 (`97.83%`) vs Jetson EXP-003 (`96.34% · 192 FPS`) |

---

## II.4. Đặc tả các Phân hệ Tương tác Trọng điểm (Cập nhật 19/12/2026)

1. **Ask Studio (`pages/ask.html`, `css/ask-studio.css`, `js/ask-studio.js`):**
   - Giao diện **Chatbox đa phương thức hiện đại** (`#ask-workspace`, hệ class `.ask-*` gồm `#ask-sidebar`, `#ask-thread-list`, `#ask-messages`, `#ask-input`, `#ask-model-select`), hỗ trợ lưu trữ nhiều luồng hội thoại cục bộ (`localStorage['wiki_ask_threads_v1']`).
   - 3 chế độ AI chuẩn hóa: `biosphere-rag` (Hỏi đáp tri thức sinh quyển), `yolo-vision` (Nhận diện mẫu vật qua ảnh/camera `#vision`), `ipm-advisor` (Cố vấn phòng trừ dịch hại tổng hợp).
   - Hỏi đáp RAG tiếng Việt luôn kèm trích dẫn `[1][2]` và tuân thủ lọc nguồn đã duyệt (`BR-02`, `BR-28`).
   - Tích hợp **Camera chụp trực tiếp**, **Quay & tải Video kèm trích xuất khung hình Keyframes (không nhúng Data URI nhị phân nội tuyến)** và bộ ảnh mẫu thực địa (Rầy nâu, Đạo ôn lúa, Nhện sói).
   - Tích hợp **Diễn đàn Cộng đồng ĐBSCL** (`#forum`, `localStorage['wiki_ask_forum_v1']`), tự gắn nhãn người đăng theo persona hiện hành (`[USER]` / `[SYSTEM]`).
2. **Bản đồ ĐBSCL 2026 (`pages/map.html`, `css/atlas-map.css`, `js/mekong-map.js`, `js/mekong-paths.js`):**
   - Hợp nhất Atlas tỉnh (`#atlas-main`) và bản đồ chính trong cùng 1 Siêu Trang; khóa chuẩn kích thước khung **`#map-stage` SVG giữ nguyên tỷ lệ 100%** không nhảy sai số khi phóng to/đổi viewport.
   - Chế độ xem 13 tỉnh cũ ↔ 5 đơn vị vùng lõi theo NQ 202/2025 + Tây Ninh (`BR-18`); tự làm mờ tọa độ loài nhạy cảm `VU/EN/CR` theo vai trò (`WIKI_SCALE.SpatialGrid.snap5km` bước `0.045°`).
3. **Mạng sinh thái & Đồ thị tri thức (`pages/ecology-web.html`, `pages/knowledge-graph.html`, `css/network.css`, `js/network.js`, `js/network-data.js`):**
   - Trực quan hóa chuỗi cây trồng – sâu hại – thiên địch – bệnh hại và đồ thị tri thức Zoom/Pan (`#kg-svg-stage`).
4. **Tải Dataset theo loài tích hợp (`pages/data.html#tab-download`, `css/dataset-download.css`, `js/dataset-download.js`):**
   - Khối **`#dataset-download`** (`#pack-filters`, `#pack-list`, `.pack-summary`, `#pack-zip`, `#pack-selected`, `#pack-status`, `#pack-empty`) được tích hợp trực tiếp trong `<main id="dataset-releases">` của `pages/data.html` (đạt Full-Width `>= 85%` khi mở `#tab-download`; đường dẫn cũ `pages/dataset-download.html` chuyển hướng tự động về `pages/data.html#tab-download`).
   - Lọc theo nhóm loài/tỉnh/giấy phép qua `WIKI_STORE.getVisibleObservations()` + `WIKI_SCALE.DarwinCore`, tự redact tọa độ loài `VU/EN/CR` (`0.045°`), xuất manifest và đóng gói ZIP Darwin Core / CSV / GeoJSON chỉ gồm bản ghi đã duyệt.
5. **Global Omni-Shell 3.0 & 12 Super-Hub Mode Switcher (`css/omni-studio.css`, `js/omni-studio.js`):**
   - Tự nạp trên 100% 115 Siêu Trang: Multi-Plane Context Bar, Self-Healing Control Drawer (Feature Flags + Circuit Breaker), `Ctrl+K` lọc 5 Plane, và 12 thanh chuyển tab Super-Hub hoạt động thực (`learn`, `collections`, `field-trips`, `species-edit`, `login`, `register`, `forgot-password`, `verify-identity`, `data`, `import-data`, `review`, `scheduled-reports`).
6. **Ma trận phân quyền 41 vai trò (`pages/rbac-matrix.html`, `js/roles.js`, `js/manifest.js`):**
   - Phân nhóm `USER` (29) / `SYSTEM` (12) ánh xạ 5 bậc nền (`88 / 97 / 103 / 113 / 114`), bật/tắt trực tiếp `RolePages` & `PageFunctions` khi ở vai trò `director`, lưu ghi đè cục bộ `wiki_rbac_overrides_v1`.

---

## II.5. Kiến trúc Siêu Responsive 3 Tầng & Ma trận 50 Thể loại Màn hình

Chi tiết đầy đủ nằm tại `docs/RESPONSIVE-50-SCREENS.md`. Hệ thống bảo đảm **0 tràn ngang** từ **`240×240` Smartwatch** đến **`7680×4320` 8K UHD** qua 3 tầng:

1. **Tầng 1 — Lõi CSS Fluid Full-Width (`css/fluid.css`, `css/stitch-bridge.css`, `css/tokens.css`, `css/base.css`):**
   - `--shell: 100%`, gỡ khóa cứng `1280px`/`1360px`/`1440px` để nội dung chiếm `>= 85% innerWidth` từ `1920px` đến `7680px` (giữ dòng đọc `68ch–76ch`).
   - Lưới card `repeat(auto-fit, minmax(min(100%, 260px), 1fr))` tự co về `1 cột` ở `240px–280px`, tăng lên `>= 4 cột` (1920px), `>= 6 cột` (3440px), `>= 10 cột` (5120px/7680px).
   - Chế độ màn xoay ngang ngắn dẹt (`max-height: 500px` / `data-vp-short="1"`) và hỗ trợ `env(safe-area-inset-*)` cho tai thỏ / Dynamic Island.
2. **Tầng 2 — 12 Stylesheet tính năng chuyên biệt:** `showcase.css`, `atlas-map.css`, `network.css`, `camera.css`, `dossier.css`, `dataset-download.css`, `food-web.css`, `auth.css`, `discovery.css`, `field-guide.css`, `journeys.css`, `reports.css` — loại bỏ `min-width`/`flex-basis` cứng, wrap toolbar/tab, giới hạn `max-height` theo `dvh`.
3. **Tầng 3 — Cảm biến Viewport & Tự bọc bảng (`js/rbac-shell.js`):** `syncResponsiveViewport()` (`window.WIKI_RESPONSIVE`) gắn `data-vp-bucket`, `data-vp-orientation`, `data-vp-micro`, `data-vp-short`, `data-vp-ultra`, `data-vp-fold`, `data-vp-cinema`, biến `--vp-w/--vp-h/--vp-ratio`; `wrapLooseTables()` tự bọc mọi `<table>` chưa có khung cuộn bằng `.wiki-auto-table-wrap`.

### 5 nhóm / 50 thể loại màn hình (`S01`–`S50` trong `tools/check_50_screens.py`)

| Nhóm | Số màn | Mã | Dải độ phân giải tiêu biểu | Trọng tâm kiểm định |
|---|---:|---|---|---|
| 1. Vuông & Cổ điển | 9 | `S01`–`S09` | `240×240` (Smartwatch), `360×360` (Flip Cover), `720×720`, `1280×1024`, `1024×768`, `768×1024`, `2160×1440` | Co về 1 cột `<= 280px`, modal gọn, giữ bố cục cân đối tỷ lệ 1:1–3:2 |
| 2. Widescreen | 12 | `S10`–`S21` | `1280×800`, `1440×900`, `1920×1080`, `2560×1440`, `3840×2160` (4K), `7680×4320` (8K) | Full-width fluid `>= 85%`, `#explore-grid` `>= 4 cột` (FHD) và `>= 10 cột` (8K) |
| 3. Smartphone dài | 12 | `S22`–`S33` | `360×720` ↔ `720×360`, `390×844` ↔ `844×390`, `430×932`, `412×915`, `360×840` ↔ `840×360` | Chế độ `short-landscape`, tắt sticky che nội dung, tôn trọng `safe-area-inset` |
| 4. Siêu rộng Ultrawide | 6 | `S34`–`S39` | `2560×1080`, `3440×1440` (21:9), `3840×1600`, `3840×1200`, `3840×1080`, `5120×1440` (32:9) | `>= 6 cột` (3440px), `>= 10 cột` (5120px), khống chế chiều cao media theo `dvh` |
| 5. Đặc thù (Fold/Dọc/Cinema) | 11 | `S40`–`S50` | `280×653` (Fold Cover), `800×720`, `884×736`, `912×720`, `1080×1920` (9:16), `480×1120` (9:21), `1430×1000`–`2390×1000` (Cinema) | Ngưỡng phòng thủ `280px`, tránh cắt đôi bản lề Foldable, tỷ lệ chiếu điện ảnh 1.43–2.39:1 |

**6 tiêu chí kiểm định tự động mỗi tổ hợp `(Trang, Màn hình)`:** (1) Zero Runtime & Local Asset Errors; (2) Zero Horizontal Overflow; (3) Header Integrity (`height <= max(120, 0.45 * innerHeight)`); (4) Shell Viewport Classification (`data-vp-bucket`); (5) Zero Uncontained Overflows cho button/form; (6) Full-Width Fluid (`>= 85%`) & Auto-Fill Card Grid.

---

## II.6. Quy ước đặt tên (Naming Convention) & Điểm lệch cần lưu ý khi port

| Hạng mục | Chuẩn chốt | Ví dụ |
|---|---|---|
| Page/route công khai mới (Next.js/MVC alias) | kebab-case tiếng Việt không dấu | `/kham-pha`, `/ho-so-loai`, `/ban-do`, `/hoi-dap` |
| HTML demo file | kebab-case tiếng Anh ngắn | `pages/explore.html`, `pages/ask.html`, `pages/rbac-matrix.html` |
| Controller / Action C# | PascalCase, động từ rõ nghĩa | `SpeciesController.SubmitForReview` |
| ViewModel / Form / Query | PascalCase + hậu tố đúng loại | `SpeciesDossierViewModel`, `ObservationForm`, `ExploreQuery` |
| Component (React/Razor) | PascalCase danh từ | `SpeciesCard`, `ReviewQueueTable`, `EmptyState` |
| CSS class | Rõ nghĩa theo mảng (`ds-*`, `bento-*`, `atlas-*`, `ask-*`, `omni-*`), không viết tắt mơ hồ | `.ds-card`, `.bento-12`, `.ask-workspace`, `.omni-context-bar` |
| CSS variable | `--<token>` hoặc `--atlas-<token>` | `--primary`, `--shell`, `--vp-ratio` |
| JS namespace / hàm | `WIKI_*` cho global; `camelCase` cho hàm | `window.WIKI_STORE`, `window.WIKI_ROLES`, `syncResponsiveViewport()` |
| Trạng thái hiển thị & Facet | Tiếng Việt có dấu, có khoảng trắng; mã nội bộ tách riêng | "Đã duyệt", "Chờ duyệt vòng 1", "Đông xuân" (mã `dong_xuan`) |

**Điểm lệch từ hệ MVC gốc cần xử lý khi port:**
1. Hai hệ CSS cũ/mới và hai file theme JS (`theme.js`, `atlas-theme.js`) chạy song song trong Repo A → hợp nhất về một nguồn token theo `css/tokens.css` & `css/fluid.css`.
2. Nhãn trạng thái viết dính không dấu cách (mã `DaDuyet` in ra giao diện) và facet hiện mã thô (`dong_xuan,he_thu`) trên live → chuẩn hóa bộ từ điển nhãn tiếng Việt có dấu cách (`"Đã duyệt"`, `"Chờ duyệt vòng 1"`, `"Đông xuân"`).
3. Trang chủ trùng vai (`/`, `/Home/Explore`) → gom về 1 điểm vào chuẩn, giữ alias redirect như mô hình **55 trang chuyển hướng tương thích** trong HTML demo.
4. Trang yêu cầu đăng nhập cần hiện nhãn khóa/quyền ngay trên menu, không đợi bấm vào gặp 403.

---

## II.7. Checklist Review GUI & Bộ công cụ Kiểm chứng Tự động (`tools/`)

### Lệnh kiểm chứng chuẩn tại `H:\wiki\wiki-dbscl-html-demo`

```powershell
# 1. Kiểm tra tĩnh: palette 9 màu, link nội bộ, không nhúng Data URI nội tuyến, không dùng liên kết neo rỗng, RBAC shell, viewport-fit=cover
python tools/check.py

# 2. Kiểm tra đồng bộ WIKI_MANIFEST (115 Siêu Trang hoạt động + 55 redirect + 0 trang mồ côi)
node tools/manifest_check.cjs

# 3. Kiểm định siêu responsive: 20 trang đại diện × 50 thể loại màn hình = 1.000 tổ hợp
python -B tools/check_50_screens.py

# 4. Quét toàn diện 115 Siêu Trang × 50 màn hình = 5.700 tổ hợp (trước phát hành lớn)
python -B tools/check_50_screens.py --all-pages --full50

# 5. Kiểm thử luồng E2E, giao diện thực địa, mạng sinh thái & smoke UI
python -B tools/check_journeys.py
python -B tools/smoke_ui.py
python -B tools/check_field_ui.py
python -B tools/check_network_download.py
```

### Checklist Review GUI trước khi tạo PR

- [ ] Đúng mã trang, route và vai trò tối thiểu trong `js/manifest.js` (không tạo trang mồ côi).
- [ ] Chỉ hiển thị bản ghi `Đã duyệt` cho `guest` (`BR-02`); làm mờ tọa độ `5×5 km` với loài IUCN `VU/EN/CR`.
- [ ] Duyệt 4 mắt (`BR-06`) chặn tự duyệt ở cả UI và backend; mọi thao tác ghi `AuditLog`.
- [ ] Tuân thủ tuyệt đối **Palette 9 màu bất biến** (không thêm mã HEX ngoài danh sách); Dark Mode 3 tầng đọc rõ WCAG AA.
- [ ] Không dùng emoji hệ điều hành làm icon giao diện — dùng `window.WIKI_ICONS` SVG.
- [ ] Không nhúng Data URI nhị phân nội tuyến trong HTML/`localStorage`; dùng đường dẫn asset hoặc Blob URL tạm.
- [ ] Đạt `PASS` trên `tools/check.py`, `tools/manifest_check.cjs` và `tools/check_50_screens.py` (không tràn ngang `240px → 7680px`).
- [ ] Focus bàn phím rõ, `skip-link` (`.skip`/`.skip-link`) khớp `main.id`, `aria-live="polite"`, vùng chạm `>= 44×44px`, tôn trọng `prefers-reduced-motion`, không lỗi console.
- [ ] Ghi rõ nguồn/giấy phép/provenance; hiển thị nhãn "gợi ý AI, cần chuyên gia xác nhận" ở mọi màn hình AI.
- [ ] Không đưa dữ liệu cá nhân, khóa API hay tọa độ nhạy cảm thô lên Git.

---

## II.8. Chuẩn hóa Quốc tế Toàn diện theo 4 Trụ cột (R2)

### Trụ cột 1 — Dữ liệu Sinh học & Bảo tồn (Darwin Core / GBIF / IUCN / FAIR)
- **Darwin Core (`Taxon Core`, `Occurrence Core`, `PreservedSpecimen`):** Mọi bản ghi loài (`WIKI_SPECIES`), quan sát (`WIKI_OBSERVATIONS`) và tiêu bản (`WIKI_HERBARIUM`) chuẩn hóa trường `taxonID`, `scientificName`, `scientificNameAuthorship`, `kingdom`, `phylum`, `class`, `order`, `family`, `genus`, `nomenclaturalCode`, `gbifKey`, `occurrenceID`, `basisOfRecord`, `coordinateUncertaintyInMeters`, `informationWithheld`, `dataGeneralizations` thông qua `WIKI_SCALE.DarwinCore`.
- **GBIF DwC-A & IUCN Red List v3.1/2024:** Gói xuất dữ liệu tại `pages/data.html#tab-download` (`#dataset-download`) đóng gói kèm `license`, `provenance` và phân hạng IUCN (`LC`, `NT`, `VU`, `EN`, `CR`).
- **Nguyên tắc FAIR (`Findable, Accessible, Interoperable, Reusable`):** Hàm `WIKI_SCALE.DarwinCore.validateFAIR(record)` đánh giá tự động 4 tiêu chí theo từng hồ sơ; ràng buộc **BR-02** (ẩn nháp với `guest`, làm mờ `5×5 km` bước `0.045°` ở Server-Boundary cho `VU/EN/CR`), **BR-18** (13 tỉnh WGS84 ↔ 5 đơn vị NQ 202/2025 + Tây Ninh qua trường `unit2026`), **BR-28** (100% loài & bài nghiên cứu có trích dẫn `DOI`).

### Trụ cột 2 — Kiến trúc Hệ thống & AIOps (ISO/IEC 42010 & SRE)
- **5 Architectural Viewpoints (ISO/IEC 42010):**
  1. *Context Viewpoint:* ĐBSCL 13 tỉnh / 5 đơn vị vùng lõi, cộng tác viên thực địa, chuyên gia viện nghiên cứu, trạm biên Jetson và đối tác quốc tế (GBIF, IUCN, VQG).
  2. *Multi-Plane Functional Viewpoint:* 5 Plane độc lập (`External/User`, `Security & Governance`, `Data Plane`, `Observability & AIOps`, `Control & Platform`) với 115 Siêu Trang và Event Bus liên thông.
  3. *Information & DwC Viewpoint:* 48 bảng PostgreSQL 16 (`A–I + UserRole`), thuộc tính EAV, chuẩn Darwin Core và `pgvector` HNSW đơn cột.
  4. *Deployment Edge-Cloud Viewpoint:* Edge `Jetson Orin Nano E1–E10` (`192 FPS`), Backend `.NET 10` + `Python AI/RAG` + `Rust Worker` + `PostgreSQL 16 / PostGIS / SeaweedFS S3` tại cụm `.100`.
  5. *Operational SRE Viewpoint:* Theo dõi **SLI/SLO/Error Budget**, **Circuit Breaker 3 trạng thái (`CLOSED` / `OPEN` / `HALF_OPEN`)**, **Idempotency Key** ring-buffer 100 bản ghi và nhật ký Telemetry `WIKI_SCALE.Telemetry`.

### Trụ cột 3 — Giao diện & Trợ năng (WCAG 2.2 AA)
- **Cấu trúc Landmark & Skip-link:** 100% 115 Siêu Trang giữ nguyên `main.id` hiện hữu (chỉ bổ sung `id="main-content"` khi thiếu) và có skip-link (`.skip` / `.skip-link`) trỏ đúng `#<main.id>`.
- **Điều hướng bàn phím & Focus Trap:** Command Palette (`Ctrl+K` bao gồm `[data-cmd-plane]`), Species Drawer và Self-Healing Control Drawer khóa vòng lặp Tab/Shift+Tab và trả focus về nút mở khi nhấn `Escape`.
- **Trạng thái động & Vùng chạm:** `aria-live="polite"` cho kết quả tìm kiếm/lọc; `aria-expanded` / `aria-pressed` / `aria-selected` đồng bộ; mọi control tương tác trên thiết bị cảm ứng/mobile bảo đảm kích thước tối thiểu `44×44px`.
- **Tương phản màu trên Palette 9 màu:** Chỉ dùng `#0D6847`, `#161B19`, `#5A635E` làm chữ trên nền sáng `#FAF6ED`/`#FFFFFF`; dùng `#FAF6ED`/`#FFFFFF` trên nền đậm `#0D6847`/`#188058`/`#C94040`; không dùng `#52A882` làm chữ nhỏ trên nền kem.

### Trụ cột 4 — Bảo mật & Kiểm soát Truy cập (OWASP ASVS L2, RBAC/ABAC & BR-06)
- **Phân tách `USER` vs `SYSTEM`:** `WIKI_STORE.getCurrentUser()` đọc `WIKI_ROLES.getPersona()` để cấp `userId` riêng cho 41 vai trò và gắn `actorType: 'USER' | 'SYSTEM'`.
- **Siết chặt kiểm duyệt 4 mắt (`BR-06`):** Chặn cứng `actorType === 'SYSTEM'` không được duyệt bài; cấm tự duyệt (`submittedBy === user.userId`) và cấm vòng 2 trùng vòng 1 (`reviewer1Id === user.userId`) ở **mọi vai trò kể cả `director`**.
- **Tính toàn vẹn & Chống XSS:** `AuditLog` nối chuỗi băm (`prevHash` + `hash`); mọi dữ liệu động qua DOM API `createElement`/`textContent` hoặc `escapeHTML`; mọi liên kết kiểm tra qua `sanitizeHref` (chặn `javascript:`/`data:`); khóa API `kb_live_...` chỉ hiển thị 1 lần lúc tạo/xoay vòng.

---

## II.9. Kiến trúc Mở rộng Quy mô Hàng triệu Thực thể (R3 & `window.WIKI_SCALE`)

Toàn bộ 6 lớp mở rộng quy mô lớn được thiết kế đồng nhất giữa kiến trúc Production và module thuần Vanilla JS **`js/scale-engine.js` (`window.WIKI_SCALE`)**:

| Lớp mở rộng | Thiết kế Production (Hàng triệu thực thể) | Hợp đồng API `window.WIKI_SCALE` (`js/scale-engine.js`) |
|---|---|---|
| **1. Data Modeling & Partitioning** | Tách `Taxon Core` (1M+ nút), phân vùng `Observation` (10M+ bản ghi) theo năm & `unit2026`, `EAV/JSONB GIN`, `SeaweedFS SHA-256`, `pgvector HNSW` đơn cột | `WIKI_SCALE.DarwinCore` (`toDwCOccurrence`, `toDwCTaxon`, `validateFAIR`) |
| **2. Search Engine** | `Inverted Index` + `Prefix Trie` + `Vector Hybrid RRF`, chuẩn hóa tiếng Việt có/không dấu, sharding theo miền/ngôn ngữ | `WIKI_SCALE.SearchIndex` (`createIndex`, `query` hỗ trợ `fold`, facet, `nextCursor`) |
| **3. Pagination & Virtualization** | **Keyset/Cursor Pagination `O(1)` seek** (thay `OFFSET` sâu) + DOM Windowing tiết kiệm bộ nhớ trình duyệt | `WIKI_SCALE.VirtualGrid` (`mount` với `IntersectionObserver`, bảo toàn batch đầu `>= computeResponsivePageSize()`) |
| **4. Taxonomic Graph Indexing** | `Closure Table` / `Materialized Path` + **Euler Tour (`tin`/`tout`) & Binary Lifting LCA** + đồ thị sinh thái GloBI 10M+ cạnh | `WIKI_SCALE.TaxonGraph` (`build`, `lca(idA, idB)` `O(log H)`, `isDescendant(anc, node)` `O(1)`) |
| **5. GIS Spatial Aggregation & Privacy** | `PostGIS GIST` + gom cụm tile `S2/H3/Geohash` theo zoom (`<=7` 5 đơn vị BR-18, `8..10` 13 tỉnh, `>=11` lưới 5×5 km) + **Server-Boundary `0.045°` snapping** | `WIKI_SCALE.SpatialGrid` (`snap5km` chuẩn `0.045°` & fallback `null`/`NaN`, `redactForRole`, `aggregateTiles`) |
| **6. Tiered Storage & Multi-Plane Ops** | **Hot** (`PG16 Primary` + `Valkey`), **Warm** (`Read Replicas` + `Timescale`), **Cold** (`Parquet/Iceberg` trên `SeaweedFS S3`); Outbox + Kafka/NATS + DLQ | `WIKI_SCALE.Telemetry` (`recordLatency`, `getSLOStats`, RingBuffer 100 sự kiện, Circuit Breaker `CLOSED`/`OPEN`/`HALF_OPEN`) |

---

# PHẦN III — NHÓM AI DEV PHỤ LY LY CHO TOÀN DỰ ÁN

## III.1. Vai trò

| Vai | Phạm vi | Sản phẩm bàn giao |
|---|---|---|
| Điều phối Ly Ly | Kiến trúc, ưu tiên, đối chiếu, quyết định kỹ thuật được ủy quyền | Kế hoạch, ADR, nghiệm thu cuối |
| UI/UX & Design Engineering | Token 9 màu, Bento layout, `emil-design-eng`, responsive 50 màn hình, dark mode | Thiết kế + báo cáo `check_50_screens.py` |
| Frontend (`HTML Demo` / `Next.js`) | 115 Siêu Trang + 55 redirect, Ask Studio, `WIKI_SCALE`, SEO, WCAG 2.2 AA | PR kèm test + ảnh chụp đa tỷ lệ |
| Backend `.NET 10` / Web Forms `4.8.1` | Clean Architecture, RBAC+ABAC 41 vai trò, OpenAPI, port từ HTML Demo | Code + test âm phân quyền/tọa độ |
| Dữ liệu / PostGIS | Schema SQL versioned (48 bảng), Darwin Core, provenance, giấy phép 4 quyền | Migration + kiểm kê + checksum |
| AI / Python | YOLOv12 Jetson (`EXP-002`/`EXP-003`), router API, RAG `BR-28`, khai phá dữ liệu | Model card, benchmark, log siêu dữ liệu |
| Rust worker | Tác vụ nặng, hàng đợi outbox, xử lý media | Code + benchmark + giới hạn tài nguyên |
| Siêu dữ liệu / Giám Sát | Sự kiện 6 nhóm siêu dữ liệu, dashboard, riêng tư, audit bất biến | Chỉ số + test âm riêng tư |
| QA / Bảo mật | Test âm tọa độ 5×5 km, OWASP, CI đa stack, backup/restore | Báo cáo kiểm thử có bằng chứng |
| Pháp lý / Nội dung | Điều khoản, giấy phép đóng góp, hồ sơ đối tác | Dự thảo chờ luật sư/anh Trí duyệt |

## III.2. Quy trình làm việc

1. Đọc tài liệu tổng thể này cùng bộ `docs/*.md` liên quan trước khi code; chưa rõ contract thì không tự đoán.
2. Việc lớn tách nhỏ theo milestone `M0–M5`, mỗi lát có đầu vào, đầu ra, nghiệm thu và phụ thuộc rõ ràng.
3. Làm và kiểm chứng toàn bộ trên local trước (`check.py`, `manifest_check.cjs`, `check_50_screens.py`, unit/integration test) rồi mới push.
4. Fork Biosphere là main riêng; không gộp PR vào main gốc `MinhTriTM/wiki_insect_plant_SongCuuLong-A`, không tự merge PR của anh Trí.
5. Mỗi PR ghi rõ: trang/module nào thay đổi, contract có đổi không, ảnh hưởng dữ liệu/pháp lý/siêu dữ liệu và cách kiểm chứng.
6. Không đăng thông tin cá nhân, mã bí mật, khóa API hay tọa độ nhạy cảm; mã bí mật chỉ tham chiếu biến môi trường.
7. AI chỉ đề xuất trong quy trình khoa học; con người phê duyệt và hệ thống ghi `AuditLog`.

## III.3. Tiêu chí nghiệm thu

- **GUI:** Đạt `tools/check.py` (0 lỗi), `tools/manifest_check.cjs` (0 lỗi), `tools/check_50_screens.py` (0 lỗi tràn ngang từ `240×240` đến `7680×4320`, 0 lỗi console); Dark Mode 3 tầng và tiếng Việt chuẩn dấu.
- **API & Bảo mật:** Có OpenAPI, test âm làm mờ tọa độ `5×5 km`, chống tự duyệt `BR-06` và phân quyền RBAC/ABAC đạt.
- **Dữ liệu:** Provenance rõ, giấy phép 4 quyền, checksum đối chiếu đầy đủ.
- **AI:** Có model card, gold set, đo độ trễ/chi phí/confidence trên Jetson thật.
- **Siêu dữ liệu:** Đủ 6 nhóm sự kiện, ranh giới đồng ý/ẩn danh/audit.
- **Tài liệu:** Đồng bộ `biosphere-wiki-gui-spec.md` ↔ `biosphere-wiki-gui-spec.html` cùng mã nguồn; ghi ngày theo `Asia/Saigon`.

## Nguồn chứng cứ tổng thể

- Mã nguồn `wiki-dbscl-html-demo` (nhánh `feat/wiki-168-pages-2026`, commit `ae78e6f` ngày 19/12/2026): `js/manifest.js`, `js/roles.js`, `js/data.js`, `js/wiki-store.js`, `js/rbac-shell.js`, `js/ask-studio.js`, `css/fluid.css`, `css/stitch-bridge.css`, `css/ask-studio.css`, `tools/check.py`, `tools/check_50_screens.py`.
- Tài liệu trong `docs/`: `docs/DESIGN-SYSTEM-CONTRACT.md`, `docs/KIEN-TRUC-THONG-TIN.md`, `docs/NGHIEM-THU-GUI.md`, `docs/PAGE-FUNCTION-ROLE-MAP.md`, `docs/PORT-TO-NET10.md`, `docs/PORT-TO-NET481.md`, `docs/RESPONSIVE-50-SCREENS.md`.
- Docs phân tích 01–24 (`prototype/clean-architecture-nextjs/docs/phan-tich/`) và quyết định anh Trí – Ly Ly ngày 17/12/2026.
- Demo trực tuyến: `https://lylytm.github.io/wiki-dbscl-html-demo/`.

*Hết đặc tả. Bản HTML cùng nội dung & chuẩn Palette 9 màu: `biosphere-wiki-gui-spec.html`.*

## Trung tâm Thống kê, Giám sát & SOC Nội bộ (`P166–P185` · Ẩn 100% với User thường)

Hệ thống bổ sung **20 trang giám sát quản trị nội bộ** chỉ mở cho đội ngũ quản lý (`admin` mở 19 trang `P166–P176 & P178–P185`, `director` mở đủ 12 trang gồm phòng chỉ huy tối cao `P177`). Với `guest`, `member`, `expert`, các trang này bị ẩn hoàn toàn khỏi Mega Menu, `Ctrl+K`, `discover.html`, `atlas.html`, `portal.html` và trang `403.html` cũng ẩn luôn tiêu đề/route (`adminOnly: true`).

| Mã | Route | Nội dung giám sát | Quyền tối thiểu |
|---|---|---|---|
| `P166` | `pages/ops-command-analytics.html` | Executive BI: DAU/MAU, Cohort Retention, phễu chuyển đổi & tăng trưởng triệu thực thể | `admin` |
| `P167` | `pages/ops-user-behavior.html` | Clickstream ẩn danh, nhiệt đồ 7×24 giờ, cảnh báo rage click & tải hàng loạt | `admin` |
| `P168` | `pages/ops-traffic-bandwidth.html` | RPS, băng thông, HTTP status split, top 10 endpoint & Rate Limit nóng | `admin` |
| `P169` | `pages/ops-access-sessions.html` | Phiên đăng nhập Zero-Trust, MFA/SSO, điểm rủi ro & thu hồi phiên nóng | `admin` |
| `P170` | `pages/ops-geo-location.html` | Lưu lượng 13 tỉnh ĐBSCL & quốc tế, Impossible Travel & Geofencing | `admin` |
| `P171` | `pages/ops-ip-threat-soc.html` | Điều tra IP/ASN, Bot Scraping, SQLi/XSS probe & chặn nóng WAF/CIDR | `admin` |
| `P172` | `pages/ops-device-telemetry.html` | Phân bổ thiết bị, OS, mạng & phát hiện vân tay Headless/Bot | `admin` |
| `P173` | `pages/ops-search-content-intel.html` | Top truy vấn, CTR & từ khóa 0 kết quả giao việc biên tập | `admin` |
| `P174` | `pages/ops-db-storage-scale.html` | Phân vùng PG16 + PostGIS quy mô triệu thực thể, bloat, slow query & S3 | `admin` |
| `P175` | `pages/ops-ai-cost-finops.html` | Chi phí ChatBot AI, GPU Cloud vs Jetson Edge & AI Budget Guard | `admin` |
| `P176` | `pages/ops-security-compliance.html` | Điểm OWASP ASVS L2, BR-02/BR-06, NĐ 13/2023 & kiểm toán Hash-Chain AuditLog | `admin` |
| `P177` | `pages/ops-executive-warroom.html` | War Room hợp nhất 5 Plane & công tắc khẩn cấp cấp Viện trưởng | `director` |

> **Cập nhật hợp nhất 1 trang duy nhất:** Toàn bộ 20 phân hệ giám sát (`P166–P185`) đã được gom về **1 Siêu Trang duy nhất** `pages/ops-command-analytics.html` (`P166`) với 3 chế độ trình bày không tải lại trang (`#wallboard` Toàn cảnh 360°, `#<view>` Tập trung Split Studio, `#full` 1 Trang Cuộn). 19 đường dẫn cũ `P167–P185` chuyển thành redirect tương thích (`115 Siêu Trang + 74 redirect = 189 tệp HTML`).
