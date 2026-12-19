# Kiến trúc Multi-Plane & Autonomous siêu cấp — Biosphere Wiki ĐBSCL

> Trạng thái: nghiên cứu + thiết kế đích, chưa code toàn hệ thống, chưa merge main.
> Phạm vi: repo GUI demo `wiki-dbscl-html-demo` (149 trang chính thức + 20 redirect, nhánh `feat/wiki-168-pages-2026`, host/tên miền của anh Trí) và fork hệ thống `Biosphere-Wiki-DBSCL` (main riêng, không gộp repo gốc).
> Nền đã chốt giữ nguyên: Zero-Load Authorization, role chuẩn Viện Nghiên cứu, .NET 10 + Python + Rust, PostgreSQL/PostGIS, Next.js TypeScript, Clean Architecture, AI ba nhánh YOLO Jetson Orin Nano 8GB / API thị giác ngoài / LLM API, ngân sách API trần 1 triệu đồng/tháng giai đoạn học phần, lộ trình ĐBSCL → Việt Nam → khu vực.

## 1. Kết luận một câu

Khung Multi-Plane của anh đúng hướng và **khớp tự nhiên với Zero-Load**: Zero-Load chính là Policy Enforcement ở tầng giao diện/API, Navigation Manifest là quyết định chính sách đã biên dịch cho từng phiên. Nâng cấp siêu cấp không phải thêm microservice, mà là: tách 6 plane rõ trách nhiệm, thêm **Edge/Field Plane** (Jetson + offline thực địa) và **Data Governance Plane** (provenance, giấy phép, tọa độ nhạy cảm) mà khung gốc chưa có, event catalog có outbox/idempotency, self-healing chỉ tự làm việc đảo ngược được và luôn có guardrail con người.

## 2. Đối chiếu khung anh gửi với hiện trạng: giữ / chỉnh / bỏ

| Khung anh gửi | Hiện trạng Biosphere | Quyết định |
|---|---|---|
| Tách Control/Data Plane | Admin/RBAC matrix đã tách trang, nhưng chưa tách cụm triển khai | **Giữ, siết thêm**: admin API và user API khác route group, khác token scope, khác rate limit; control plane sống độc lập khi data plane lỗi |
| Security & Governance: Gateway + Policy Engine ABAC/ReBAC + Audit immutable | Zero-Load: DB ma trận role×page, manifest chỉ trả `Allowed=true`, PageFunction, 403/401 khi gõ thẳng | **Giữ Zero-Load làm PEP**, policy engine là PDP phía sau; không thay Zero-Load bằng gateway thuần |
| Event-Driven xương sống Kafka/NATS | Chưa có event bus chính thức; giám sát/siêu dữ liệu là nhánh bắt buộc từ giai đoạn 1 | **Giữ nguyên tắc, chỉnh công nghệ theo nấc**: nấc 1 outbox trong PostgreSQL + worker; nấc 2 NATS JetStream; Kafka chỉ khi throughput/retention thật sự cần |
| Observability/AIOps tự rollback/failover/scale | Trang P79 hạ tầng/SLA, KB-PERF | **Giữ, thêm guardrail**: tự động chỉ cho hành động đảo ngược được, có ngân sách lỗi, kill switch và phê duyệt người cho hành động không đảo ngược |
| GitOps/Feature Flags/Canary | Chưa chuẩn hóa | **Giữ**, dùng OpenFeature làm API cờ, Git là nguồn sự thật cấu hình |
| Modular Monolith nấc 1 | Clean Architecture .NET 10 | **Giữ tuyệt đối** ở giai đoạn học phần; tách service theo bằng chứng tải, không theo sơ đồ |
| Merchant/Partner ở User Layer | Đối tác viện nghiên cứu chỉ liên hệ sau giai đoạn 1 | **Chỉnh**: External Layer gồm khách, cộng đồng, chuyên gia, viện, đối tác dữ liệu, máy (SYSTEM role) |
| — (chưa có) | Jetson edge, offline thực địa, tọa độ loài nhạy cảm, provenance/giấy phép, Darwin Core/GBIF | **Thêm 2 plane**: Edge/Field và Data Governance |

Điểm chồng chéo cần tránh: Policy Engine không được trùng logic với ma trận DB Zero-Load. Một nguồn sự thật duy nhất: ma trận role×page×PageFunction trong DB là dữ liệu chính sách; policy engine đọc/biên dịch nó, không tự sinh luật riêng. Audit log không trùng event bus: event là sự kiện nghiệp vụ, audit là bằng chứng ai làm gì khi nào, ghi append-only và băm chuỗi.

## 3. Bằng chứng chuẩn/thực hành (phân biệt với đề xuất)

- **Zero Trust (NIST SP 800-207)**: tách Policy Engine (quyết định), Policy Administrator (thiết lập phiên/token), Policy Enforcement Point (chặn trên đường dữ liệu). Ánh xạ Biosphere: PDP = policy service đọc ma trận Zero-Load + thuộc tính ngữ cảnh; PEP = API gateway + middleware .NET + manifest giao diện; PA = phát token phiên ngắn hạn kèm scope.
- **OPA vs OpenFGA**: OPA mạnh policy-as-code ABAC điều kiện phức tạp; OpenFGA (Zanzibar/ReBAC) mạnh quan hệ "ai là editor của dataset/trang/loài nào", truy vấn ngược "user xem được gì" — đúng bài toán Navigation Manifest. Đề xuất: OpenFGA cho quan hệ tài nguyên, luật ABAC đơn giản (mùa vụ, vùng, độ nhạy tọa độ) ở policy service; chưa cần cả hai ở nấc 1.
- **Transactional Outbox + CDC**: ghi thay đổi nghiệp vụ và event trong cùng transaction DB, relay phát sau; consumer idempotent cho hiệu quả effectively-once. Raw CDC lộ schema nội bộ nên chỉ dùng cho replication nội bộ, integration event đi qua outbox.
- **Progressive delivery**: feature flag tách deploy khỏi release, canary theo SLO, GitOps làm nguồn sự thật, rollback tự động khi đốt ngân sách lỗi. OpenFeature tránh khóa nhà cung cấp.
- **GBIF/Darwin Core**: occurrence bắt buộc `occurrenceID`, `basisOfRecord`, `scientificName`, `eventDate`; tọa độ kèm `coordinateUncertaintyInMeters`, `geodeticDatum`; loài nhạy cảm phải generalize tọa độ và ghi `informationWithheld`/`dataGeneralizations`, trách nhiệm thuộc nhà xuất bản dữ liệu.

Nguồn: NIST SP 800-207 (2020); tài liệu OpenFGA/OPA và so sánh ReBAC/ABAC; mẫu Transactional Outbox/Debezium CDC; GBIF data quality requirements và IPT manual về generalize loài nhạy cảm; thực hành OpenFeature/GitOps/canary theo SLO.

## 4. Kiến trúc đích 6 plane

```mermaid
flowchart TB
  subgraph EXT["1. External / User Layer"]
    U["Khách · Cộng đồng · Chuyên gia · Viện · Đối tác"]
    M["SYSTEM roles: crawler, AI, đồng bộ"]
  end
  subgraph SEC["2. Security & Governance Plane"]
    GW["API Gateway / PEP"]
    PDP["Policy Decision: Zero-Load matrix + ABAC/ReBAC"]
    AUD["Audit append-only, băm chuỗi"]
  end
  subgraph DATA["3. Data Plane"]
    SVC[".NET 10 Modular Monolith: Species, Observation, Review, Dataset"]
    PY["Python: RAG, ETL, nhận diện"]
    RS["Rust: worker hiệu năng cao khi cần"]
    DB["PostgreSQL + PostGIS + pgvector"]
    OBJ["Object storage: ảnh, media, export"]
    OUT["Outbox -> Event Bus (NATS ở nấc 2)"]
  end
  subgraph EDGE["4. Edge / Field Plane"]
    JET["Jetson Orin Nano: YOLO local"]
    OFF["PWA offline thực địa, hàng đợi đồng bộ"]
  end
  subgraph GOV["5. Data Governance Plane"]
    PROV["Provenance, giấy phép, Darwin Core/GBIF"]
    SENS["Tọa độ nhạy cảm: generalize theo cấp"]
    QUAL["Chất lượng dữ liệu, kiểm duyệt 4 mắt"]
  end
  subgraph OPS["6. Control + Observability Plane"]
    ADM["Admin Console tách cụm"]
    GIT["GitOps, Feature Flag, Canary"]
    TEL["OpenTelemetry logs/metrics/traces"]
    HEAL["Self-healing có guardrail"]
  end
  U --> GW --> PDP --> SVC
  M --> GW
  SVC --> DB
  SVC --> OBJ
  SVC --> OUT --> PY
  JET -->|"kết quả đề xuất, không tự duyệt"| GW
  OFF -->|"đồng bộ idempotent"| GW
  SVC --> PROV
  DB --> SENS
  SVC --> TEL --> HEAL
  HEAL -->|"chỉ hành động đảo ngược được"| SVC
  ADM --> PDP
  GIT --> SVC
  GW --> AUD
  ADM --> AUD
```

### Luồng chính

1. **Tra cứu loài**: khách → gateway → PDP biên dịch Navigation Manifest → API chỉ trả trang/hàm được phép → dữ liệu công khai đã generalize tọa độ nhạy cảm.
2. **Đóng góp quan sát**: PWA offline ghi occurrence + ảnh + GPS vào hàng đợi cục bộ, đồng bộ bằng idempotency key; server ghi DB + outbox cùng transaction; event `ObservationSubmitted` kích hoạt kiểm tra trùng, AI đề xuất định danh, hàng đợi kiểm duyệt.
3. **Kiểm duyệt**: chuyên gia duyệt/từ chối theo PageFunction; role máy chỉ đề xuất, không tự duyệt; mọi quyết định ghi audit và event `ObservationReviewed`.
4. **AI nhận diện**: Jetson YOLO local trước; độ tin cậy thấp mới gọi API thị giác ngoài trong ngân sách; LLM chỉ tóm tắt/giải thích có trích nguồn, không bịa định danh.
5. **Xuất dữ liệu**: dataset release đóng băng phiên bản, xuất Darwin Core Archive, kèm giấy phép, provenance và mức generalize tọa độ.

### Zero-Load nâng cấp

- Manifest ký số, có phiên bản chính sách và thời hạn ngắn; client không tự suy quyền.
- Ba lớp chặn: không nút/DOM, không bundle/JSON, API kiểm tra lại và DB row-level security cho dữ liệu nhạy cảm.
- PageFunction là scope trong token; hành động nhạy cảm yêu cầu step-up xác thực.
- Điểm lệch hiện tại 17/39 trang Hệ thống guest mở được phải chốt: siết theo đề xuất Excel hoặc ghi rõ showcase demo, không để trạng thái mập mờ khi lên hệ thống thật.

### Event catalog tối thiểu

`ObservationSubmitted`, `ObservationReviewed`, `SpeciesUpdated`, `IdentificationProposed`, `DatasetReleased`, `PolicyChanged`, `SensitiveCoordinateAccessed`, `SyncConflictDetected`, `AiQuotaThresholdReached`. Mỗi event: id UUID, aggregate id, phiên bản schema, thời gian, actor, trace id, payload tối thiểu không chứa tọa độ chính xác của loài nhạy cảm.

### Self-healing contract

- Tự động được: restart worker, tắt feature flag lỗi, rollback canary khi SLO cháy, chuyển API AI sang Jetson/local khi hết quota, giãn hàng đợi đồng bộ.
- Cần người duyệt: xóa dữ liệu, đổi chính sách quyền, mở tọa độ nhạy cảm, rollback migration, chi vượt ngân sách API.
- Mọi hành động tự động ghi audit, có kill switch và giới hạn tần suất.

### Bảo mật, backup, chi phí

- Token ngắn hạn, scope theo PageFunction, rate limit theo actor/IP, Argon2id giữ nguyên, bí mật qua biến môi trường/kho an toàn, không ghi vào repo.
- Backup PostgreSQL PITR, object storage versioning, diễn tập restore định kỳ; RPO/RTO ghi thành SLO đo được.
- Ngân sách API 1 triệu/tháng: ưu tiên Jetson/local và cache; API ngoài có quota cứng theo ngày, cảnh báo 70/90%, tự ngắt ở 100%; Adaption credit để dành dữ liệu/fine-tune, không đốt thử nghiệm nhỏ.

## 5. Lộ trình 3 nấc gắn M0–M5

| Nấc | Việc làm ngay | Nghiệm thu đo được |
|---|---|---|
| 1. Nền móng sạch (M0–M2) | Modular monolith, Zero-Load manifest ký số, outbox trong PostgreSQL, OpenTelemetry, feature flag, admin tách route/scope, backup/restore drill | Checker GUI PASS; test quyền: guest không tải được bundle trang cấm; restore thử thành công; trace xuyên suốt 1 request |
| 2. Tách plane + tự động hóa (M3–M4) | NATS JetStream, OpenFGA cho quan hệ dataset/trang, GitOps + canary theo SLO, PWA offline đồng bộ idempotent, Jetson vào luồng đề xuất | Đồng bộ offline không trùng bản ghi khi gửi lại; canary tự rollback khi lỗi vượt ngưỡng; manifest sinh từ quan hệ đúng ma trận |
| 3. Tự trị có guardrail (M5) | Rule self-healing đảo ngược được, shadow traffic, chaos drill, xuất GBIF/Darwin Core, mở rộng Việt Nam/khu vực theo vùng dữ liệu | Diễn tập sập worker tự hồi phục trong SLO; dataset release qua validator Darwin Core; audit chuỗi băm kiểm chứng được |

Rủi ro chính: quá tải vận hành cho một người, policy trùng lặp hai nguồn sự thật, lộ tọa độ loài nhạy cảm qua event/log, chi API vượt trần, index/kiểm duyệt thành cổ chai. Giảm thiểu bằng nấc nhỏ, một nguồn chính sách, payload tối thiểu, quota cứng và hàng đợi kiểm duyệt có ưu tiên.

## 6. Quyết định cần anh Trí

1. Chốt siết quyền 17 trang Hệ thống guest theo đề xuất hay giữ showcase demo. Anh chỉ cần trả lời "siết" hoặc "giữ showcase".
2. Chốt giấy phép mã nguồn fork (đề xuất MIT) và thời điểm mở dataset GBIF/Hugging Face ở M5.
3. Khi triển khai thật trên server của anh: anh kéo nhánh GUI về và reload web tĩnh; host/tên miền/DNS em không đụng.
