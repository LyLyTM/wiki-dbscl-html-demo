# Đối chiếu Chuẩn Giám sát Thế giới 2025–2026 & Kiến trúc 20 Phòng Nội bộ (`P166–P185`)

Tài liệu này tổng hợp các chuẩn mực **Observability 2.0**, **AI/LLM Observability**, **Data Observability**, **SecOps (SIEM/UEBA/MITRE)** và **Supply Chain / DR** hàng đầu thế giới năm 2025–2026, đồng thời ánh xạ trực tiếp sang **20 phòng giám sát quản trị nội bộ** của **Biosphere Wiki ĐBSCL** (ẩn hoàn toàn 100% với `guest`, `member`, `expert` qua Zero-Load RBAC).

---

## 1. Tám trụ cột chuẩn giám sát hàng đầu thế giới 2025–2026

### 1.1 OpenTelemetry (OTel) & Distributed Tracing + Continuous Profiling
- **Chuẩn thực tế ngành:** Mọi dịch vụ xuất thống nhất Traces, Metrics, Logs và Continuous Profiling (kiểu Pyroscope/Parca) qua **OpenTelemetry Collector**, truyền **W3C Trace Context** xuyên suốt HTTP, gRPC và Event Bus (Kafka/NATS).
- **Kiểm soát chi phí ở quy mô triệu thực thể:** Áp dụng **Tail-Based Sampling** (bỏ qua phần lớn 200 OK lặp lại, giữ 100% trace lỗi, độ trễ cao p99 và truy vấn loài nhạy cảm), lọc PII ngay tại Collector.

### 1.2 eBPF Kernel Telemetry & Sơ đồ Phụ thuộc Tự động
- **Thế hệ mới không xâm lấn mã nguồn:** Dùng **eBPF** (như Cilium Hubble, Pixie, Grafana Beyla, Falco) đọc thẳng syscall, TCP retransmit, DNS latency, Disk I/O ở tầng kernel.
- **Sơ đồ phụ thuộc sống (Service Map):** Tự động dựng đồ thị dịch vụ kèm chỉ số **RED** (*Rate, Errors, Duration*) và phát hiện truy cập bất thường bên trong container.

### 1.3 Real User Monitoring (RUM) + Synthetic Monitoring Đa vùng
- **Trải nghiệm người dùng thực:** Liên kết Frontend Session với Backend Trace, đo trực tiếp **Core Web Vitals** (`LCP`, `INP`, `CLS`, `TTFB`) theo mạng `4G/5G/Wi-Fi/Offline PWA` và nhóm lỗi JavaScript kiểu Sentry (`Issue Grouping`).
- **Chủ động trước sự cố:** Chạy **Synthetic Probes** liên tục từ nhiều điểm quan trắc (Cần Thơ, An Giang, Cà Mau, Đồng Tháp, TP.HCM, Hà Nội, Singapore, Tokyo) để bắt lỗi trước khi người dùng gặp phải.

### 1.4 Google SRE SLO, Error Budget Burn Rate & Incident Command
- **Chống nhiễu cảnh báo (Alert Fatigue):** Thay ngưỡng tĩnh (`CPU > 90%`) bằng **Multi-Window, Multi-Burn-Rate Alerts** dựa trên **Error Budget** (tốc độ tiêu hao ngân sách lỗi trong `1h / 6h / 30d`).
- **Vận hành sự cố chuyên nghiệp:** Phân loại `SEV-1/2/3`, theo dõi `MTTR`, quy trình `Investigating → Mitigated → Resolved` và biên bản **Blameless Postmortem**.

### 1.5 AI/LLM & Computer Vision Observability (MLOps / LLMOps)
- **AI hỏng âm thầm về ngữ nghĩa:** HTTP `200 OK` không đảm bảo câu trả lời RAG đúng sự thật. Chuẩn ngành (Langfuse, Arize Phoenix, MLflow, Datadog AI) giám sát **Hallucination / Groundedness Score** bằng *LLM-as-a-Judge*, truy vết từng chunk RAG và **Token Economics**.
- **Computer Vision ngoài thực địa:** Giám sát **Data Drift & Concept Drift** của mô hình YOLOv12-Insect20 khi điều kiện ánh sáng/bối cảnh chuyển từ **Mùa Khô** sang **Mùa Nước Nổi**, đóng băng phiên bản và đưa lớp suy giảm vào hàng đợi tái huấn luyện.

### 1.6 Data Observability 5 trụ cột & OpenLineage
- Áp dụng 5 trụ cột của chuẩn Data Observability (kiểu Monte Carlo / Soda / Great Expectations):
  1. **Freshness** (độ tươi dữ liệu)
  2. **Volume** (biến động số dòng bất thường)
  3. **Schema Drift** (thay đổi cột/kiểu ngoài ý muốn)
  4. **Distribution** (tỷ lệ Null, phân bố bất thường)
  5. **Lineage** (phả hệ DAG xuyên suốt theo chuẩn **OpenLineage**)

### 1.7 SecOps SIEM, MITRE ATT&CK + MITRE ATLAS & UEBA
- **Tương quan đa nguồn (SIEM):** Hợp nhất log API Gateway, WAF, AI Prompt Firewall và AuditLog.
- **Khung mối đe dọa kép:** Kết hợp **MITRE ATT&CK** (tấn công hạ tầng/API truyền thống) và **MITRE ATLAS** (tấn công AI: *Prompt Injection*, *Data/Model Poisoning*, *Model Extraction*).
- **UEBA cho cả Con người lẫn 12 SYSTEM Agents:** Phát hiện hành vi bất thường của tài khoản người dùng lẫn *service principal* tự động (`svc-jetson-*`, `svc-etl-gbif`, `svc-ai-rag`) kết hợp **Canary Honeytrap**.

### 1.8 Supply Chain Security (SBOM/CVE), Chứng chỉ mTLS & DR (RPO/RTO)
- Quản trị danh mục thành phần phần mềm **SBOM (CycloneDX)**, phân loại ưu tiên vá lỗi **CVE** (`Critical/High/Medium`).
- Theo dõi vòng đời chứng chỉ **TLS & mTLS Jetson Edge**, xoay vòng khóa định kỳ.
- Diễn tập khôi phục thảm họa **DR Failover** đo thực tế **RPO** (*mất dữ liệu tối đa*) và **RTO** (*thời gian phục hồi tối đa*).

---

## 2. Ánh xạ 1-1 sang 20 Phòng Giám sát Nội bộ (`P166–P185`)

Tất cả 20 trang đều gắn `adminOnly: true` trong `js/manifest.js`, ẩn khỏi Mega Menu / `Ctrl+K` / `discover.html` / `atlas.html` / `portal.html` đối với `guest`, `member`, `expert`, và ẩn tiêu đề/route trên `pages/403.html`.

| Mã | Route | Nhóm năng lực | Chuẩn thế giới áp dụng | Quyền tối thiểu |
|---|---|---|---|---|
| `P166` | `pages/ops-command-analytics.html` | Executive BI | DAU/MAU, Cohort Retention, Phễu tăng trưởng triệu thực thể | `admin` |
| `P167` | `pages/ops-user-behavior.html` | Hành vi & Clickstream | Product Analytics, Heatmap 7×24h, phát hiện Rage Click | `admin` |
| `P168` | `pages/ops-traffic-bandwidth.html` | Lưu lượng & API | RED metrics, CDN/Redis Cache Hit, Rate Limit nóng | `admin` |
| `P169` | `pages/ops-access-sessions.html` | Phiên Zero-Trust | MFA/SSO, Session Risk Scoring, Force Revoke | `admin` |
| `P170` | `pages/ops-geo-location.html` | Địa lý & Geofencing | Impossible Travel, 13 tỉnh ĐBSCL + bảo vệ loài Sách Đỏ | `admin` |
| `P171` | `pages/ops-ip-threat-soc.html` | IP & WAF/SOC | Threat Intel IP/ASN, OWASP CRS v4, chặn CIDR nóng | `admin` |
| `P172` | `pages/ops-device-telemetry.html` | Thiết bị & Fingerprint | Bot/Headless detection, Entropy, Jetson Edge IoT | `admin` |
| `P173` | `pages/ops-search-content-intel.html` | Tình báo Tìm kiếm | Search CTR, Zero-Result backlog | `admin` |
| `P174` | `pages/ops-db-storage-scale.html` | CSDL Triệu Thực thể | PG16 Partitioning, GiST/GIN/HNSW, Slow Query, Event Bus lag | `admin` |
| `P175` | `pages/ops-ai-cost-finops.html` | AI & Cloud FinOps | Token Economics, Edge Offload, AI Budget Guard | `admin` |
| `P176` | `pages/ops-security-compliance.html` | Tuân thủ & Audit | OWASP ASVS L2, BR-02/BR-06, NĐ 13/2023, Hash-Chain | `admin` |
| `P177` | `pages/ops-executive-warroom.html` | War Room Hợp nhất | Chỉ huy 5 Plane, 20 phòng & công tắc khẩn cấp | `director` |
| `P178` | `pages/ops-distributed-tracing.html` | **Tracing & Profiling** | **OpenTelemetry, W3C Trace Context, Tail Sampling, Pyroscope** | `admin` |
| `P179` | `pages/ops-rum-synthetic.html` | **RUM & Synthetic** | **Core Web Vitals (LCP/INP/CLS), Sentry Grouping, 8 Probes** | `admin` |
| `P180` | `pages/ops-slo-incidents.html` | **SRE SLO & Sự cố** | **Google SRE Burn Rate, SEV-1/2/3, MTTR, Blameless Postmortem** | `admin` |
| `P181` | `pages/ops-ebpf-servicemap.html` | **eBPF & Service Map** | **eBPF Kernel, RED Dependency DAG, Falco Runtime Syscall** | `admin` |
| `P182` | `pages/ops-ai-llm-drift.html` | **AI/LLM & CV Drift** | **LLM-as-a-Judge Groundedness, RAG Trace, YOLOv12 Drift** | `admin` |
| `P183` | `pages/ops-data-lineage-obs.html` | **Data Observability** | **5 Trụ cột (Freshness/Volume/Schema/Null/Lineage), OpenLineage** | `admin` |
| `P184` | `pages/ops-siem-mitre-ueba.html` | **SIEM / MITRE / UEBA** | **MITRE ATT&CK + ATLAS, UEBA 12 SYSTEM Agents, Honeytrap** | `admin` |
| `P185` | `pages/ops-sbom-cve-dr.html` | **SBOM / CVE / DR** | **CycloneDX SBOM, CVE Triage, mTLS Rotation, RPO/RTO Drill** | `admin` |

---

## 3. Lộ trình nối dữ liệu thật khi lên Production (.NET 10 + Server .100)
1. **Nấc 1 (Thu thập chuẩn mở):** Gắn OpenTelemetry SDK vào .NET 10 API & Python RAG Sidecar; gửi về OTel Collector (lọc PII, Tail-Based Sampling).
2. **Nấc 2 (Lưu trữ tối ưu chi phí):** ClickHouse / Grafana Tempo + Loki + Prometheus (retention 30 ngày nóng, nén S3 SeaweedFS lạnh).
3. **Nấc 3 (Tự trị & SecOps):** Bật eBPF Cilium/Falco trên node Linux, đẩy sự kiện Prompt Firewall & AuditLog sang SIEM/UEBA, tự động chạy DR Drill hàng quý.

> **Cập nhật hợp nhất 1 trang duy nhất:** Toàn bộ 20 phân hệ giám sát (`P166–P185`) đã được gom về **1 Siêu Trang duy nhất** `pages/ops-command-analytics.html` (`P166`) với 3 chế độ trình bày không tải lại trang (`#wallboard` Toàn cảnh 360°, `#<view>` Tập trung Split Studio, `#full` 1 Trang Cuộn). 19 đường dẫn cũ `P167–P185` chuyển thành redirect tương thích (`115 Siêu Trang + 74 redirect = 189 tệp HTML`).
