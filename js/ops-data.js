// Dữ liệu mô phỏng vận hành & tình báo nội bộ cho 12 Phòng Giám sát Quản trị (P166–P177)
// Lưu ý quyền riêng tư: IP & mã người dùng đều ẩn danh hóa theo Nghị định 13/2023/NĐ-CP & GDPR.
(function () {
  'use strict';

  var NAV_ROOMS = [
    {
      code: 'P166',
      view: 'analytics',
      href: 'ops-command-analytics.html',
      shortTitle: 'Điều hành BI',
      title: 'Phân tích Điều hành Tổng hợp (Executive BI)',
      planeLabel: '5. Điều khiển · Control Plane',
      minRole: 'admin',
      summary: 'Theo dõi DAU/MAU, tỷ lệ giữ chân cohort, phễu đóng góp dữ liệu, tiến độ mở rộng hàng triệu thực thể và hiệu quả kiểm duyệt 4 mắt.'
    },
    {
      code: 'P167',
      view: 'behavior',
      href: 'ops-user-behavior.html',
      shortTitle: 'Hành vi User',
      title: 'Giám sát Hành vi Người dùng & Clickstream',
      planeLabel: '4. Giám sát · Observability',
      minRole: 'admin',
      summary: 'Phân tích dòng sự kiện thao tác, thời gian dừng trang, nhiệt đồ 7×24 giờ và cảnh báo sớm hành vi bất thường (rage click, tải hàng loạt).'
    },
    {
      code: 'P168',
      view: 'traffic',
      href: 'ops-traffic-bandwidth.html',
      shortTitle: 'Lưu lượng & API',
      title: 'Giám sát Lưu lượng, Băng thông & Endpoint',
      planeLabel: '4. Giám sát · Observability',
      minRole: 'admin',
      summary: 'Đo lường RPS, băng thông ra/vào, tỷ lệ trúng bộ nhớ đệm CDN/Redis, mã lỗi HTTP và điều chỉnh Rate Limit nóng theo thời gian thực.'
    },
    {
      code: 'P169',
      view: 'sessions',
      href: 'ops-access-sessions.html',
      shortTitle: 'Phiên truy cập',
      title: 'Giám sát Phiên Truy cập & Đăng nhập Zero-Trust',
      planeLabel: '2. Bảo mật · Security Plane',
      minRole: 'admin',
      summary: 'Quản lý toàn bộ phiên đang mở, xác thực MFA/SSO, điểm rủi ro theo thời gian thực và thu hồi phiên nghi vấn ngay lập tức.'
    },
    {
      code: 'P170',
      view: 'geo',
      href: 'ops-geo-location.html',
      shortTitle: 'Vị trí & Geo',
      title: 'Giám sát Vị trí Địa lý, Di chuyển Bất thường & Geofencing',
      planeLabel: '4. Giám sát · Observability',
      minRole: 'admin',
      summary: 'Thống kê lưu lượng từ 13 tỉnh ĐBSCL & quốc tế, phát hiện dịch chuyển không hợp lý (Impossible Travel) và bảo vệ vùng sinh cảnh loài quý hiếm.'
    },
    {
      code: 'P171',
      view: 'ipSoc',
      href: 'ops-ip-threat-soc.html',
      shortTitle: 'IP & SOC/WAF',
      title: 'Điều tra IP, Bot Scraping & Tường lửa WAF (SOC)',
      planeLabel: '2. Bảo mật · Security Plane',
      minRole: 'admin',
      summary: 'Chấm điểm uy tín IP/ASN, phát hiện bot cào dữ liệu, SQLi/XSS probe, Tor Exit và chặn nóng dải IP/CIDR ngay trên WAF mô phỏng.'
    },
    {
      code: 'P172',
      view: 'devices',
      href: 'ops-device-telemetry.html',
      shortTitle: 'Thiết bị & Mạng',
      title: 'Giám sát Thiết bị, Hệ điều hành, Trình duyệt & Fingerprint',
      planeLabel: '4. Giám sát · Observability',
      minRole: 'admin',
      summary: 'Phân tích tỷ trọng Desktop/Mobile/Jetson Edge IoT, trình duyệt tự động hóa (Headless) và phát hiện giả mạo vân tay thiết bị.'
    },
    {
      code: 'P173',
      view: 'searchIntel',
      href: 'ops-search-content-intel.html',
      shortTitle: 'Tìm kiếm & Nội dung',
      title: 'Tình báo Tìm kiếm, Từ khóa 0 kết quả & Độ nóng Loài',
      planeLabel: '5. Điều khiển · Control Plane',
      minRole: 'admin',
      summary: 'Phân tích CTR truy vấn, phát hiện từ khóa người dùng tìm nhưng chưa có hồ sơ để giao nhiệm vụ bổ sung dữ liệu kịp thời.'
    },
    {
      code: 'P174',
      view: 'dbScale',
      href: 'ops-db-storage-scale.html',
      shortTitle: 'CSDL Triệu Thực thể',
      title: 'Giám sát CSDL, Partitioning, Cache & Lưu trữ Quy mô Triệu Thực thể',
      planeLabel: '4. Giám sát · Observability',
      minRole: 'admin',
      summary: 'Theo dõi sức khỏe các bảng phân vùng PostgreSQL 16 + PostGIS, chỉ mục tìm kiếm đảo, độ trễ Replica, Event Bus và dung lượng S3.'
    },
    {
      code: 'P175',
      view: 'finops',
      href: 'ops-ai-cost-finops.html',
      shortTitle: 'Chi phí FinOps',
      title: 'Quản trị Chi phí AI, GPU & Hạ tầng (FinOps)',
      planeLabel: '5. Điều khiển · Control Plane',
      minRole: 'admin',
      summary: 'Kiểm soát chi phí token ChatBot AI, GPU Cloud RTX 5090 so với Jetson Edge, lưu trữ S3, băng thông CDN và cảnh báo vượt ngân sách.'
    },
    {
      code: 'P176',
      view: 'compliance',
      href: 'ops-security-compliance.html',
      shortTitle: 'Tuân thủ & Audit',
      title: 'Trung tâm Tuân thủ Bảo mật, Quyền riêng tư & Audit Integrity',
      planeLabel: '2. Bảo mật · Security Plane',
      minRole: 'admin',
      summary: 'Đánh giá OWASP ASVS L2, quy tắc BR-02/BR-06, chuẩn FAIR, Nghị định 13/2023/NĐ-CP và xác thực chuỗi băm AuditLog bất biến.'
    },
    {
      code: 'P177',
      view: 'warroom',
      href: 'ops-executive-warroom.html',
      shortTitle: 'War Room',
      title: 'Phòng Chỉ huy Hợp nhất & Công tắc Khẩn cấp (Độc quyền Viện trưởng)',
      planeLabel: '5. Điều khiển · Tối cao',
      minRole: 'director',
      summary: 'Tầm nhìn chỉ huy duy nhất hợp nhất 5 Plane, mức đe dọa toàn cục, sức khỏe 12 phòng giám sát và các công tắc khẩn cấp cấp Viện trưởng.'
    }
  ];

  var RANGE_FACTOR = {
    '15m': 0.04,
    '24h': 1,
    '7d': 6.4,
    '30d': 26.5
  };

  var ANALYTICS = {
    growthMonths: ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'],
    entitiesThousands: [142, 198, 256, 338, 412, 509, 618, 742, 865, 998, 1124, 1258],
    dauSeries: [1180, 1290, 1410, 1380, 1620, 1790, 1950, 2210, 2380, 2610, 2790, 3140],
    funnel: [
      { label: 'Truy cập Cổng Tra cứu', value: 18420 },
      { label: 'Tìm kiếm & Lọc loài', value: 11280 },
      { label: 'Xem chi tiết hồ sơ Darwin Core', value: 6420 },
      { label: 'Gửi quan sát thực địa / Ảnh AI', value: 1190 },
      { label: 'Đã duyệt 4 mắt (BR-06)', value: 942 }
    ],
    cohorts: [
      { week: 'Tuần 45', size: 840, d1: 68, d7: 49, d14: 41, d30: 34 },
      { week: 'Tuần 46', size: 920, d1: 70, d7: 51, d14: 43, d30: 36 },
      { week: 'Tuần 47', size: 1010, d1: 72, d7: 53, d14: 45, d30: 38 },
      { week: 'Tuần 48', size: 1140, d1: 74, d7: 55, d14: 47, d30: 39 },
      { week: 'Tuần 49', size: 1290, d1: 75, d7: 57, d14: 49, d30: 0 },
      { week: 'Tuần 50', size: 1410, d1: 77, d7: 59, d14: 0, d30: 0 }
    ]
  };

  var BEHAVIOR_EVENTS = [
    { ts: '02:51:12', actor: 'anon-u-4821', role: 'guest', page: '/pages/explore.html', action: 'Lọc IUCN: EN/CR + Phân trang sâu', dwell: '42s', scroll: '88%', signal: 'Bình thường', risk: 12 },
    { ts: '02:50:48', actor: 'bot-idx-901', role: 'guest', page: '/pages/data.html#tab-download', action: 'Tải liên tiếp 18 gói CSV/GeoJSON', dwell: '3s', scroll: '10%', signal: 'Tải hàng loạt', risk: 86 },
    { ts: '02:49:33', actor: 'anon-u-1104', role: 'member', page: '/pages/ask.html#vision', action: 'Gửi 2 ảnh nhận diện rầy nâu', dwell: '115s', scroll: '94%', signal: 'Bình thường', risk: 8 },
    { ts: '02:48:19', actor: 'anon-u-7720', role: 'guest', page: '/pages/map.html', action: 'Zoom liên tục vùng Sếu đầu đỏ Tràm Chim', dwell: '64s', scroll: '72%', signal: 'Thăm dò tọa độ', risk: 67 },
    { ts: '02:47:05', actor: 'anon-u-3319', role: 'expert', page: '/pages/review.html', action: 'Phê duyệt vòng 1 hồ sơ OBS-2026-441', dwell: '198s', scroll: '100%', signal: 'Hợp lệ BR-06', risk: 5 },
    { ts: '02:46:41', actor: 'anon-u-6021', role: 'guest', page: '/pages/login.html', action: 'Rage click nút Đăng nhập (9 lần/4s)', dwell: '14s', scroll: '20%', signal: 'Rage Click', risk: 54 },
    { ts: '02:45:29', actor: 'anon-u-2190', role: 'member', page: '/pages/taxonomy.html', action: 'Mở Sunburst + So sánh LCA 3 loài', dwell: '143s', scroll: '91%', signal: 'Bình thường', risk: 6 },
    { ts: '02:44:10', actor: 'anon-u-8812', role: 'guest', page: '/pages/species.html?id=grus-antigone', action: 'Thử truy vấn tham số rawGps=true', dwell: '6s', scroll: '18%', signal: 'Thăm dò tham số', risk: 79 },
    { ts: '02:42:55', actor: 'anon-u-5502', role: 'member', page: '/pages/collections.html#tab-watchlist', action: 'Lưu 4 loài vào Watchlist', dwell: '52s', scroll: '65%', signal: 'Bình thường', risk: 4 },
    { ts: '02:41:14', actor: 'anon-u-4490', role: 'guest', page: '/pages/advanced-search.html', action: 'Tìm kiếm "thuoc tru sau sau cuon la"', dwell: '38s', scroll: '82%', signal: 'Bình thường', risk: 9 },
    { ts: '02:40:02', actor: 'anon-u-9901', role: 'guest', page: '/pages/ops-ip-threat-soc.html', action: 'Gõ URL nội bộ bị chặn 403', dwell: '1s', scroll: '0%', signal: 'Dò đường dẫn', risk: 91 },
    { ts: '02:38:47', actor: 'anon-u-1452', role: 'expert', page: '/pages/redlist.html', action: 'Xuất báo cáo IUCN 13 tỉnh ĐBSCL', dwell: '210s', scroll: '96%', signal: 'Hợp lệ ABAC', risk: 7 },
    { ts: '02:37:19', actor: 'anon-u-3827', role: 'member', page: '/pages/learn.html#tab-quiz-1000', action: 'Hoàn thành 15 câu trắc nghiệm IPM', dwell: '264s', scroll: '100%', signal: 'Bình thường', risk: 3 },
    { ts: '02:35:40', actor: 'anon-u-7194', role: 'guest', page: '/pages/api-portal.html', action: 'Gọi thử sandbox vượt ngưỡng 60 req/p', dwell: '22s', scroll: '44%', signal: 'Vượt hạn mức', risk: 62 },
    { ts: '02:34:08', actor: 'anon-u-6183', role: 'member', page: '/pages/field-trips.html#tab-checklist', action: 'Đánh dấu 6 thiết bị khảo sát', dwell: '76s', scroll: '85%', signal: 'Bình thường', risk: 4 },
    { ts: '02:32:51', actor: 'anon-u-2044', role: 'guest', page: '/pages/atlas.html', action: 'Chuyển bộ lọc 5 Plane / 3 Nấc', dwell: '49s', scroll: '79%', signal: 'Bình thường', risk: 6 }
  ];

  // Heatmap 7 ngày (T2..CN) x 24 giờ (00..23)
  var HEATMAP_7X24 = [
    [14,10,8,7,9,18,36,58,74,82,79,68,62,76,84,88,80,69,64,72,66,52,36,22],
    [16,11,8,7,10,19,38,61,77,85,81,70,65,79,88,92,84,72,67,74,69,55,39,24],
    [15,10,7,6,11,21,41,63,79,86,83,72,66,81,89,94,85,74,69,76,71,56,40,25],
    [17,12,9,8,12,22,42,65,80,88,84,74,68,82,91,96,87,75,71,79,73,58,41,26],
    [19,13,9,8,13,24,45,67,82,90,86,75,69,84,93,98,89,78,75,83,77,61,44,29],
    [22,16,12,10,12,20,34,51,64,72,76,71,68,70,73,77,74,72,79,88,84,70,52,34],
    [20,14,11,9,10,16,28,42,54,62,65,61,59,61,64,68,65,63,74,84,78,63,46,29]
  ];

  var TRAFFIC = {
    hours: ['00h','02h','04h','06h','08h','10h','12h','14h','16h','18h','20h','22h'],
    rps: [182, 144, 126, 268, 540, 712, 628, 795, 842, 690, 612, 348],
    bandwidthMbps: [96, 74, 68, 142, 310, 428, 376, 488, 512, 410, 356, 198],
    statusSplit: [
      { label: '2xx Thành công', value: 94.2, color: '#0D6847' },
      { label: '3xx Điều hướng/Cache', value: 3.6, color: '#52A882' },
      { label: '4xx Lỗi client / 403', value: 1.9, color: '#5A635E' },
      { label: '5xx Lỗi máy chủ', value: 0.3, color: '#C94040' }
    ],
    endpoints: [
      { path: 'GET /api/v1/species/search', rps: 248, p50: '14ms', p95: '31ms', p99: '58ms', err: '0.1%', cache: '91%' },
      { path: 'GET /api/v1/tiles/grid-5km/{z}/{x}/{y}', rps: 184, p50: '19ms', p95: '42ms', p99: '76ms', err: '0.0%', cache: '96%' },
      { path: 'GET /api/v1/species/{id}', rps: 162, p50: '9ms', p95: '22ms', p99: '41ms', err: '0.1%', cache: '94%' },
      { path: 'POST /api/v1/vision/identify', rps: 38, p50: '118ms', p95: '264ms', p99: '410ms', err: '0.6%', cache: '0%' },
      { path: 'POST /api/v1/chat/rag', rps: 26, p50: '410ms', p95: '920ms', p99: '1.4s', err: '0.8%', cache: '18%' },
      { path: 'GET /api/v1/datasets/dwc-archive', rps: 14, p50: '86ms', p95: '240ms', p99: '510ms', err: '0.2%', cache: '84%' },
      { path: 'POST /api/v1/observations', rps: 11, p50: '42ms', p95: '95ms', p99: '165ms', err: '0.4%', cache: '0%' },
      { path: 'GET /api/v1/taxon/lca', rps: 29, p50: '4ms', p95: '9ms', p99: '16ms', err: '0.0%', cache: '98%' },
      { path: 'POST /api/v1/edge/heartbeat', rps: 52, p50: '7ms', p95: '15ms', p99: '28ms', err: '0.1%', cache: '0%' },
      { path: 'POST /api/v1/auth/verify-otp', rps: 9, p50: '64ms', p95: '128ms', p99: '210ms', err: '1.4%', cache: '0%' }
    ]
  };

  var SESSIONS = [
    { sid: 'SES-9F2A1', user: 'PGS.TS. Võ Hoàng Trí', role: 'director', ip: '113.161.84.x/24', device: 'macOS · Chrome 131', location: 'Cần Thơ, VN', mfa: 'FIDO2 Passkey', loginAt: '00:18', idle: '1p', risk: 4 },
    { sid: 'SES-9F1C8', user: 'ThS. Trần Quốc Bảo', role: 'admin', ip: '14.241.102.x/24', device: 'Windows 11 · Edge', location: 'Cần Thơ, VN', mfa: 'TOTP + SSO', loginAt: '01:02', idle: '3p', risk: 7 },
    { sid: 'SES-8E9B3', user: 'TS. Lê Thị Thảo Nguyên', role: 'expert', ip: '171.244.32.x/24', device: 'Windows 11 · Chrome', location: 'An Giang, VN', mfa: 'TOTP', loginAt: '01:24', idle: '6p', risk: 9 },
    { sid: 'SES-8D7A0', user: 'Nguyễn Minh Khoa', role: 'member', ip: '27.72.148.x/24', device: 'Android 15 · Chrome', location: 'Đồng Tháp, VN', mfa: 'SMS OTP', loginAt: '01:41', idle: '2p', risk: 11 },
    { sid: 'SES-8C4E5', user: 'svc-jetson-tramchim', role: 'SYSTEM', ip: '10.100.12.x/24', device: 'Ubuntu 24 · Jetson Nano', location: 'Tràm Chim, VN', mfa: 'mTLS Cert', loginAt: '00:00', idle: '0p', risk: 2 },
    { sid: 'SES-8B2F1', user: 'acct-probe-412', role: 'guest', ip: '185.220.101.x/24', device: 'Linux · Headless', location: 'Frankfurt, DE', mfa: 'Không có', loginAt: '02:39', idle: '0p', risk: 92 },
    { sid: 'SES-8A9D4', user: 'Trần Hữu Nghĩa', role: 'member', ip: '115.79.44.x/24', device: 'iOS 18 · Safari', location: 'Cà Mau, VN', mfa: 'Email OTP', loginAt: '02:05', idle: '8p', risk: 14 },
    { sid: 'SES-7F6C2', user: 'TS. Phạm Văn Đông', role: 'expert', ip: '123.21.90.x/24', device: 'Ubuntu 24 · Firefox', location: 'Kiên Giang, VN', mfa: 'FIDO2', loginAt: '01:55', idle: '4p', risk: 6 },
    { sid: 'SES-7E5B9', user: 'anon-crawl-771', role: 'member', ip: '45.134.26.x/24', device: 'Windows 10 · Chrome', location: 'Singapore, SG', mfa: 'Email OTP', loginAt: '02:44', idle: '0p', risk: 78 },
    { sid: 'SES-7D1A7', user: 'svc-etl-gbif', role: 'SYSTEM', ip: '10.100.0.x/24', device: 'Linux Container', location: 'Server .100', mfa: 'mTLS Cert', loginAt: '00:00', idle: '0p', risk: 1 },
    { sid: 'SES-7C0E3', user: 'Huỳnh Ngọc Mai', role: 'member', ip: '116.109.18.x/24', device: 'Android 14 · Chrome', location: 'Sóc Trăng, VN', mfa: 'SMS OTP', loginAt: '02:11', idle: '5p', risk: 12 },
    { sid: 'SES-7B8F6', user: 'TS. Đỗ Hoàng Lâm', role: 'expert', ip: '42.118.210.x/24', device: 'macOS · Safari', location: 'Bến Tre, VN', mfa: 'TOTP', loginAt: '01:36', idle: '11p', risk: 5 },
    { sid: 'SES-7A3D1', user: 'unknown-vpn-18', role: 'member', ip: '104.244.72.x/24', device: 'Windows 11 · Firefox', location: 'Amsterdam, NL', mfa: 'Chưa xác minh', loginAt: '02:48', idle: '0p', risk: 84 },
    { sid: 'SES-6F9A2', user: 'Lê Thanh Sơn', role: 'member', ip: '171.236.55.x/24', device: 'iOS 17 · Safari', location: 'Long An, VN', mfa: 'SMS OTP', loginAt: '02:27', idle: '3p', risk: 9 }
  ];

  var GEO = {
    provinces: [
      { name: 'Cần Thơ', visits: 6420, alerts: 0, sensitiveQueries: 14 },
      { name: 'An Giang', visits: 3890, alerts: 1, sensitiveQueries: 22 },
      { name: 'Đồng Tháp', visits: 3610, alerts: 2, sensitiveQueries: 48 },
      { name: 'Kiên Giang', visits: 3140, alerts: 1, sensitiveQueries: 31 },
      { name: 'Cà Mau', visits: 2880, alerts: 1, sensitiveQueries: 27 },
      { name: 'Sóc Trăng', visits: 1940, alerts: 0, sensitiveQueries: 8 },
      { name: 'Bến Tre', visits: 1810, alerts: 0, sensitiveQueries: 6 },
      { name: 'Vĩnh Long', visits: 1620, alerts: 0, sensitiveQueries: 5 },
      { name: 'Trà Vinh', visits: 1430, alerts: 0, sensitiveQueries: 9 },
      { name: 'Tiền Giang', visits: 1750, alerts: 0, sensitiveQueries: 7 },
      { name: 'Long An', visits: 1690, alerts: 0, sensitiveQueries: 11 },
      { name: 'Hậu Giang', visits: 1210, alerts: 0, sensitiveQueries: 4 },
      { name: 'Bạc Liêu', visits: 1180, alerts: 0, sensitiveQueries: 10 }
    ],
    countries: [
      { code: 'VN', name: 'Việt Nam', share: 78.4, visits: 32570 },
      { code: 'SG', name: 'Singapore', share: 6.2, visits: 2576 },
      { code: 'US', name: 'Hoa Kỳ', share: 4.9, visits: 2036 },
      { code: 'JP', name: 'Nhật Bản', share: 3.1, visits: 1288 },
      { code: 'DE', name: 'Đức', share: 2.8, visits: 1163 },
      { code: 'FR', name: 'Pháp', share: 1.9, visits: 789 },
      { code: 'NL', name: 'Hà Lan', share: 1.5, visits: 623 },
      { code: 'KR', name: 'Hàn Quốc', share: 1.2, visits: 498 }
    ],
    impossibleTravel: [
      { ts: '02:48', actor: 'unknown-vpn-18', from: 'Cần Thơ, VN', to: 'Amsterdam, NL', delta: '14 phút', speed: '41.200 km/h', status: 'Cảnh báo cao' },
      { ts: '02:17', actor: 'anon-crawl-771', from: 'Đồng Tháp, VN', to: 'Singapore, SG', delta: '19 phút', speed: '3.600 km/h', status: 'Đang theo dõi' },
      { ts: '01:42', actor: 'acct-probe-412', from: 'Hà Nội, VN', to: 'Frankfurt, DE', delta: '11 phút', speed: '48.900 km/h', status: 'Đã chặn WAF' },
      { ts: '00:54', actor: 'anon-u-4410', from: 'Cà Mau, VN', to: 'Tokyo, JP', delta: '32 phút', speed: '8.400 km/h', status: 'Đang theo dõi' },
      { ts: '23:19', actor: 'anon-u-8832', from: 'Kiên Giang, VN', to: 'New York, US', delta: '24 phút', speed: '36.500 km/h', status: 'Đã chặn WAF' }
    ]
  };

  var IP_SOC = [
    { ip: '185.220.101.47', asn: 'AS205100 · Tor Exit', country: 'DE', rep: 8, kind: 'Tor Exit / Brute-Force', reqs: 1420, status: 'blocked' },
    { ip: '45.134.26.192', asn: 'AS212238 · Datacenter', country: 'SG', rep: 18, kind: 'Scraping Bot', reqs: 4890, status: 'blocked' },
    { ip: '194.26.135.88', asn: 'AS49505 · Hosting', country: 'NL', rep: 12, kind: 'SQLi Probe', reqs: 312, status: 'blocked' },
    { ip: '91.92.241.15', asn: 'AS209854 · Proxy', country: 'RO', rep: 21, kind: 'XSS Probe', reqs: 268, status: 'watch' },
    { ip: '104.244.72.201', asn: 'AS20473 · VPN', country: 'NL', rep: 29, kind: 'Datacenter VPN', reqs: 615, status: 'watch' },
    { ip: '198.51.100.42', asn: 'AS64496 · TestNet', country: 'US', rep: 24, kind: 'Credential Stuffing', reqs: 980, status: 'blocked' },
    { ip: '203.113.148.10', asn: 'AS45899 · VNPT', country: 'VN', rep: 94, kind: 'Hợp lệ (Trường ĐH)', reqs: 1284, status: 'allow' },
    { ip: '113.161.84.22', asn: 'AS45899 · VNPT', country: 'VN', rep: 98, kind: 'Hợp lệ (Viện ĐBSCL)', reqs: 842, status: 'allow' },
    { ip: '171.244.32.7', asn: 'AS7552 · Viettel', country: 'VN', rep: 92, kind: 'Hợp lệ (Trạm Thực địa)', reqs: 520, status: 'allow' },
    { ip: '14.241.102.64', asn: 'AS18403 · FPT', country: 'VN', rep: 95, kind: 'Hợp lệ (Admin Ops)', reqs: 640, status: 'allow' },
    { ip: '162.158.78.91', asn: 'AS13335 · Cloudflare', country: 'US', rep: 61, kind: 'Rate-Limit Abuse', reqs: 2210, status: 'watch' },
    { ip: '138.199.43.12', asn: 'AS212238 · Datacenter', country: 'JP', rep: 33, kind: 'Scraping Bot', reqs: 1640, status: 'watch' },
    { ip: '27.72.148.3', asn: 'AS7552 · Viettel', country: 'VN', rep: 96, kind: 'Hợp lệ (Mobile CTV)', reqs: 318, status: 'allow' },
    { ip: '2001:ee0:4f82::a1', asn: 'AS45899 · VNPT IPv6', country: 'VN', rep: 91, kind: 'Hợp lệ (IPv6)', reqs: 412, status: 'allow' }
  ];

  var DEVICES = {
    formFactors: [
      { label: 'Desktop / Laptop', value: 52.4, color: '#0D6847' },
      { label: 'Mobile (Thực địa)', value: 36.8, color: '#188058' },
      { label: 'Tablet', value: 6.1, color: '#52A882' },
      { label: 'Jetson Edge IoT', value: 3.4, color: '#5A635E' },
      { label: 'Headless / Bot', value: 1.3, color: '#C94040' }
    ],
    oses: [
      { name: 'Windows 11', pct: 34 },
      { name: 'Android 14/15', pct: 25 },
      { name: 'iOS 17/18', pct: 18 },
      { name: 'macOS', pct: 14 },
      { name: 'Ubuntu 24.04 (Server/Jetson)', pct: 9 }
    ],
    networks: [
      { name: 'Wi-Fi / Cáp quang', pct: 58 },
      { name: '5G / 4G Thực địa', pct: 31 },
      { name: 'Offline PWA Sync', pct: 11 }
    ],
    fingerprints: [
      { hash: 'fp_9a18e42b', device: 'Chrome 131 · Win11', screen: '1920×1080', entropy: '8.4 bit', anomaly: 'Không', risk: 6, state: 'Tin cậy' },
      { hash: 'fp_7c01f98d', device: 'HeadlessChrome · Linux', screen: '800×600', entropy: '2.1 bit', anomaly: 'WebGL giả lập / SwiftShader', risk: 94, state: 'Nghi vấn' },
      { hash: 'fp_5b77c12a', device: 'Safari · iOS 18', screen: '390×844', entropy: '7.9 bit', anomaly: 'Không', risk: 8, state: 'Tin cậy' },
      { hash: 'fp_4e22a66f', device: 'Python httpx · Bot', screen: 'N/A', entropy: '0.8 bit', anomaly: 'Thiếu Canvas & Font', risk: 97, state: 'Nghi vấn' },
      { hash: 'fp_3d99b10c', device: 'Jetson Orin Nano · mTLS', screen: 'Headless IoT', entropy: '9.1 bit', anomaly: 'Thiết bị nội bộ ký số', risk: 2, state: 'Tin cậy' },
      { hash: 'fp_2f41d80e', device: 'Chrome 130 · Android', screen: '412×915', entropy: '7.6 bit', anomaly: 'Không', risk: 9, state: 'Tin cậy' },
      { hash: 'fp_1a88e05c', device: 'Firefox · Linux VPN', screen: '1366×768', entropy: '4.2 bit', anomaly: 'Lệch múi giờ IP/OS', risk: 74, state: 'Cảnh báo' },
      { hash: 'fp_0c55b71a', device: 'Edge 131 · Win11', screen: '2560×1440', entropy: '8.6 bit', anomaly: 'Không', risk: 5, state: 'Tin cậy' },
      { hash: 'fp_8e14a39d', device: 'Safari · macOS', screen: '1512×982', entropy: '8.3 bit', anomaly: 'Không', risk: 4, state: 'Tin cậy' },
      { hash: 'fp_6d72c44b', device: 'Playwright · Stealth', screen: '1280×720', entropy: '3.0 bit', anomaly: 'Navigator.webdriver bị vá', risk: 89, state: 'Nghi vấn' },
      { hash: 'fp_5a31f28e', device: 'Chrome · Tablet iPad', screen: '1024×1366', entropy: '7.8 bit', anomaly: 'Không', risk: 7, state: 'Tin cậy' },
      { hash: 'fp_4b90e11c', device: 'Android WebView', screen: '360×800', entropy: '5.5 bit', anomaly: 'Tần suất gọi API cao', risk: 58, state: 'Cảnh báo' }
    ]
  };

  var SEARCH_INTEL = {
    topQueries: [
      { q: 'ray nau lua', count: 4120, ctr: '74%', p95: '18ms', trend: '+22%' },
      { q: 'seu dau do tram chim', count: 3680, ctr: '81%', p95: '16ms', trend: '+31%' },
      { q: 'nhen soi thien dich', count: 2940, ctr: '79%', p95: '19ms', trend: '+18%' },
      { q: 'sen hong dong thap', count: 2510, ctr: '86%', p95: '14ms', trend: '+9%' },
      { q: 'duoc doi ca mau', count: 2290, ctr: '77%', p95: '17ms', trend: '+15%' },
      { q: 'sau cuon la nho', count: 2140, ctr: '72%', p95: '20ms', trend: '+12%' },
      { q: 'ong ky sinh trichogramma', count: 1890, ctr: '83%', p95: '15ms', trend: '+27%' },
      { q: 'benh dao on lua', count: 1760, ctr: '68%', p95: '21ms', trend: '+19%' },
      { q: 'oc buou vang xam hai', count: 1580, ctr: '75%', p95: '16ms', trend: '+14%' },
      { q: 'tram cu u minh', count: 1410, ctr: '78%', p95: '17ms', trend: '+7%' },
      { q: 'ca tra dau song tien', count: 1280, ctr: '64%', p95: '23ms', trend: '+28%' },
      { q: 'bo rùa an rep', count: 1140, ctr: '80%', p95: '15ms', trend: '+11%' }
    ],
    zeroResults: [
      { q: 'co luc binh bien the man', count: 318, suggestion: 'Bổ sung hồ sơ Thực vật ngập mặn' },
      { q: 'tom cang xanh tu nhien hau giang', count: 274, suggestion: 'Mở rộng nhánh Giáp xác' },
      { q: 'ran ho mang chua u minh ha', count: 241, suggestion: 'Thêm cảnh báo bảo tồn Sách Đỏ' },
      { q: 'nam doi khang trichoderma', count: 219, suggestion: 'Liên kết phác đồ IPM sinh học' },
      { q: 'chim giang sen kien giang', count: 196, suggestion: 'Đồng bộ từ GBIF/eBird' },
      { q: 'luon dong mua nuoc noi', count: 182, suggestion: 'Tạo bản nháp CTV thực địa' },
      { q: 'sau duc than 2 cham gen khang', count: 164, suggestion: 'Liên kết DNA Barcode' },
      { q: 'sen trang tinh bien', count: 148, suggestion: 'Kiểm tra đồng danh (synonyms)' },
      { q: 'rong duoi chon ven song', count: 132, suggestion: 'Phân nhóm thủy sinh nội đồng' },
      { q: 'muoi anopheles vung dem', count: 119, suggestion: 'Bổ sung hồ sơ y sinh đối chứng' }
    ]
  };

  var DB_SCALE = {
    tables: [
      { name: 'occurrences_2026_q4 (PG16)', rows: '1.258.420', size: '18.4 GB', idx: 'GiST + B-Tree', bloat: '4.1%', p99: '11ms' },
      { name: 'occurrences_archive_2020_2025', rows: '2.840.110', size: '41.2 GB', idx: 'BRIN + Partition', bloat: '1.8%', p99: '29ms' },
      { name: 'species_media_objects', rows: '964.280', size: '6.8 GB', idx: 'SHA-256 + GIN', bloat: '2.6%', p99: '8ms' },
      { name: 'taxon_nodes_euler (LCA)', rows: '142.850', size: '420 MB', idx: 'Euler tin/tout', bloat: '0.9%', p99: '2ms' },
      { name: 'search_inverted_index', rows: '1.842.000', size: '9.1 GB', idx: 'GIN trigram', bloat: '6.4%', p99: '18ms' },
      { name: 'audit_log_immutable', rows: '4.120.890', size: '12.6 GB', idx: 'Hash-Chain + BRIN', bloat: '0.2%', p99: '6ms' },
      { name: 'edge_telemetry_events', rows: '7.480.500', size: '24.8 GB', idx: 'Timescale Hypertable', bloat: '3.2%', p99: '14ms' },
      { name: 'vector_embeddings_clip', rows: '880.400', size: '14.3 GB', idx: 'HNSW (pgvector)', bloat: '5.1%', p99: '26ms' },
      { name: 'user_sessions_zero_trust', rows: '34.120', size: '96 MB', idx: 'TTL Hash', bloat: '1.1%', p99: '3ms' },
      { name: 'globi_interaction_edges', rows: '312.640', size: '1.2 GB', idx: 'Composite B-Tree', bloat: '2.3%', p99: '7ms' }
    ],
    slowQueries: [
      { id: 'SQ-01', sql: 'SELECT * FROM occurrences WHERE ST_DWithin(geom, $1, 50000) ORDER BY ts DESC', p99: '412ms', rows: '12.4k', fix: 'Chuyển sang tile agg zoom 6/9' },
      { id: 'SQ-02', sql: 'SELECT count(*) FROM audit_log_immutable WHERE actor_id = $1', p99: '286ms', rows: '4.1M', fix: 'Dùng materialized summary theo ngày' },
      { id: 'SQ-03', sql: 'SELECT * FROM vector_embeddings_clip ORDER BY emb <=> $1 LIMIT 20', p99: '198ms', rows: '880k', fix: 'Tăng ef_search hoặc shard theo kingdom' },
      { id: 'SQ-04', sql: 'SELECT * FROM search_inverted_index WHERE term LIKE \'%sau%\'', p99: '174ms', rows: '1.8M', fix: 'Ưu tiên prefix Trie thay wildcard đầu' }
    ]
  };

  var FINOPS = {
    months: ['T7', 'T8', 'T9', 'T10', 'T11', 'T12'],
    totalUsd: [420, 468, 512, 548, 602, 638],
    breakdown: [
      { label: 'ChatBot AI (LLM Tokens)', value: 218, color: '#0D6847' },
      { label: 'GPU Cloud RTX 5090 (Burst)', value: 164, color: '#188058' },
      { label: 'SeaweedFS S3 & Backup', value: 92, color: '#52A882' },
      { label: 'PG16 Read Replica & Cache', value: 112, color: '#5A635E' },
      { label: 'CDN Egress & WAF', value: 52, color: '#C94040' }
    ],
    budgets: [
      { dept: 'Khối Nhận diện Ảnh AI (YOLOv12)', spent: 164, limit: 220 },
      { dept: 'Khối Hỏi đáp RAG & Học liệu', spent: 218, limit: 250 },
      { dept: 'Hạ tầng Dữ liệu & S3 Media', spent: 204, limit: 260 },
      { dept: 'Bảo mật, WAF & Giám sát AIOps', spent: 52, limit: 120 },
      { dept: 'Jetson Edge (Điện & 4G Thực địa)', spent: 38, limit: 80 }
    ]
  };

  var COMPLIANCE = {
    checks: [
      { standard: 'OWASP ASVS L2', score: '96%', status: 'Đạt', detail: 'DOM API sạch, sanitizeHref, Zero-Load Authorization, CSP' },
      { standard: 'BR-02 Làm mờ 5×5 km', score: '100%', status: 'Đạt', detail: 'Tất cả loài VU/EN/CR làm mờ 0.045° cho user thường' },
      { standard: 'BR-06 Duyệt 4 mắt độc lập', score: '100%', status: 'Đạt', detail: 'Chặn 12/12 SYSTEM role, tự duyệt & trùng vòng 1–2' },
      { standard: 'FAIR Data / Darwin Core', score: '100%', status: 'Đạt', detail: '36/36 loài đầy đủ GBIF Key, DOI, license, modified' },
      { standard: 'Nghị định 13/2023/NĐ-CP & GDPR', score: '94%', status: 'Đạt', detail: 'IP & actor ID ẩn danh hóa CIDR, chính sách giữ log 90 ngày' },
      { standard: 'WCAG 2.2 AA', score: '98%', status: 'Đạt', detail: 'Skip-link 100%, Focus Trap modal, vùng chạm 44×44px' }
    ],
    denied403: [
      { ts: '02:40:02', actor: 'anon-u-9901', role: 'guest', target: '/pages/ops-ip-threat-soc.html', reason: 'Zero-Load RBAC (adminOnly)' },
      { ts: '02:21:18', actor: 'anon-u-6044', role: 'member', target: '/pages/rbac-matrix.html', reason: 'Độc quyền Viện trưởng (P36)' },
      { ts: '01:58:09', actor: 'anon-u-2291', role: 'expert', target: '/pages/ops-executive-warroom.html', reason: 'Độc quyền Viện trưởng (P177)' },
      { ts: '01:14:52', actor: 'anon-u-5508', role: 'admin', target: '/pages/ops-executive-warroom.html', reason: 'Độc quyền Viện trưởng (P177)' },
      { ts: '00:49:11', actor: 'anon-u-7712', role: 'guest', target: '/pages/import-data.html', reason: 'Yêu cầu quyền expert+' }
    ]
  };

  window.WIKI_OPS_DATA = {
    NAV_ROOMS: NAV_ROOMS,
    RANGE_FACTOR: RANGE_FACTOR,
    ANALYTICS: ANALYTICS,
    BEHAVIOR_EVENTS: BEHAVIOR_EVENTS,
    HEATMAP_7X24: HEATMAP_7X24,
    TRAFFIC: TRAFFIC,
    SESSIONS: SESSIONS,
    GEO: GEO,
    IP_SOC: IP_SOC,
    DEVICES: DEVICES,
    SEARCH_INTEL: SEARCH_INTEL,
    DB_SCALE: DB_SCALE,
    FINOPS: FINOPS,
    COMPLIANCE: COMPLIANCE
  };
})();
