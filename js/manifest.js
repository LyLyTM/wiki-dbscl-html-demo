// Lõi RBAC + ABAC 5 bảng cho Biosphere Wiki ĐBSCL (Kiến trúc Zero-Load Navigation)
// 5 bảng mô phỏng: Pages, Roles, RolePages, UserRoles, PageFunctions
// Hỗ trợ lưu cấu hình ghi đè tại localStorage ('wiki_rbac_overrides_v1') để kiểm thử trực tiếp trên pages/rbac-matrix.html
(function () {
  var OVERRIDES_KEY = 'wiki_rbac_overrides_v1';

  var MENU_GROUPS = [
    'Tra cứu',
    'AI & Dữ liệu',
    'Đóng góp',
    'Kiểm duyệt',
    'Cộng đồng',
    'Viện & Quản trị'
  ];

  // BẢNG 1: Pages (98 trang: P01..P95 và S01..S03; một số mã lịch sử được giữ nguyên)
  var PAGES = [
    // --- Nhóm Tra cứu ---
    { code: 'P01', title: 'Trang chủ Portfolio', route: 'index.html', icon: 'home', order: 1, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Cổng giới thiệu kho tri thức sinh học ĐBSCL và tìm kiếm nhanh.' },
    { code: 'P02', title: 'Danh mục loài', route: 'pages/explore.html', icon: 'travel_explore', order: 2, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Khám phá, lọc và sắp xếp loài theo nhóm, sinh cảnh, mùa vụ và IUCN.' },
    { code: 'P03', title: 'Hồ sơ loài', route: 'pages/species.html', icon: 'eco', order: 3, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Hồ sơ chi tiết 11 lớp thông tin khoa học, hình thái EAV và sinh thái.' },
    { code: 'P04', title: 'Hồ sơ 360 sinh học', route: 'pages/species-360.html', icon: '360', order: 4, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Góc nhìn tổng thể mạng quan hệ cây trồng – sâu hại – thiên địch – bệnh.' },
    { code: 'P05', title: 'So sánh loài song song', route: 'pages/compare.html', icon: 'compare_arrows', order: 5, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Đối chiếu trực tiếp đặc điểm hình thái, sinh cảnh và phân bố giữa hai loài.' },
    { code: 'P06', title: 'Cây phân loại học', route: 'pages/taxonomy.html', icon: 'account_tree', order: 6, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Cây phân loại 7 bậc Giới → Loài kèm tên đồng nghĩa và bản đồ tư duy.' },
    { code: 'P07', title: 'Bản đồ Atlas 13 tỉnh', route: 'pages/map.html', icon: 'map', order: 7, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Bản đồ điểm quan sát WGS84 (tự động làm mờ 5×5 km với loài nhạy cảm).' },
    { code: 'P08', title: 'Mùa vụ & Lịch sinh học', route: 'pages/season.html', icon: 'calendar_month', order: 8, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Biến động quần thể sinh vật theo 4 mùa nước vùng ĐBSCL.' },
    { code: 'P09', title: 'Sinh cảnh đặc trưng ĐBSCL', route: 'pages/habitat.html', icon: 'forest', order: 9, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Rừng tràm, rừng ngập mặn, đồng lũ sâu và vùng lúa chuyên canh.' },
    { code: 'P10', title: 'Sách Đỏ & Bảo tồn IUCN', route: 'pages/redlist.html', icon: 'shield', order: 10, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Danh mục loài quý hiếm nguy cấp (CR/EN/VU) cần bảo vệ tọa độ.' },
    { code: 'P11', title: 'Thư viện Tiêu bản Herbarium', route: 'pages/herbarium.html', icon: 'photo_library', order: 11, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Lưu trữ mẫu vật ép khô, tiêu bản số và hồ sơ nơi lưu giữ.' },
    { code: 'P12', title: 'Tài liệu & Khóa nhận dạng', route: 'pages/references.html', icon: 'menu_book', order: 12, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Kho 700+ tài liệu DOI chuẩn trích dẫn APA/BibTeX và khóa định loại.' },
    { code: 'P13', title: 'Sơ đồ Atlas hệ thống', route: 'pages/atlas.html', icon: 'hub', order: 13, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Bản đồ toàn bộ chức năng khả dụng theo vai trò hiện tại (Dynamic Atlas).' },

    // --- Nhóm AI & Dữ liệu ---
    { code: 'P14', title: 'Hỏi đáp AI có nguồn', route: 'pages/ask.html', icon: 'forum', order: 14, menuGroup: 'AI & Dữ liệu', showInNav: true, isSystemBypass: false, description: 'Trợ lý hỏi đáp RAG tiếng Việt luôn đính kèm trích dẫn tài liệu kiểm duyệt.' },
    { code: 'P15', title: 'Nhận diện ảnh AI', route: 'pages/identify.html', icon: 'center_focus_strong', order: 15, menuGroup: 'AI & Dữ liệu', showInNav: true, isSystemBypass: false, description: 'Nhận diện loài qua ảnh thực địa với mô hình YOLO Jetson & top-N độ tin cậy.' },
    { code: 'P16', title: 'Bộ dữ liệu Darwin Core', route: 'pages/data.html', icon: 'dataset', order: 16, menuGroup: 'AI & Dữ liệu', showInNav: true, isSystemBypass: false, description: 'Quản lý gói phát hành DwC-A, GeoJSON, CSV kèm nguồn gốc provenance.' },
    { code: 'P17', title: 'Khai phá dữ liệu sinh học', route: 'pages/mining.html', icon: 'analytics', order: 17, menuGroup: 'AI & Dữ liệu', showInNav: true, isSystemBypass: false, description: 'Phân cụm sinh thái, luật kết hợp sâu bệnh – thiên địch và cảnh báo bất thường.' },
    { code: 'P18', title: 'Cổng API & Tài liệu SDK', route: 'pages/api-portal.html', icon: 'api', order: 18, menuGroup: 'AI & Dữ liệu', showInNav: true, isSystemBypass: false, description: 'Đặc tả OpenAPI, ví dụ cURL/Python/C# .NET 10 và chuẩn kết nối Jetson.' },

    // --- Nhóm Đóng góp (Yêu cầu đăng nhập từ member trở lên) ---
    { code: 'P34', title: 'Gửi quan sát thực địa', route: 'pages/contribute.html', icon: 'add_a_photo', order: 19, menuGroup: 'Đóng góp', showInNav: true, isSystemBypass: false, description: 'Gửi bản ghi quan sát, ảnh thực địa và tọa độ GPS vào hàng đợi kiểm duyệt.' },
    { code: 'P35', title: 'Đề xuất chỉnh sửa hồ sơ loài', route: 'pages/species-edit.html', icon: 'edit_note', order: 20, menuGroup: 'Đóng góp', showInNav: true, isSystemBypass: false, description: 'Biên tập thuộc tính EAV, tên đồng nghĩa và bổ sung nguồn tham khảo DOI.' },
    { code: 'P37', title: 'Hồ sơ thành viên & Đóng góp', route: 'pages/profile.html', icon: 'badge', order: 21, menuGroup: 'Đóng góp', showInNav: true, isSystemBypass: false, description: 'Nhật ký đóng góp cá nhân, trạng thái xác minh danh tính và phạm vi ABAC.' },
    { code: 'P38', title: 'Trung tâm cảnh báo & Thông báo', route: 'pages/notifications.html', icon: 'notifications', order: 22, menuGroup: 'Đóng góp', showInNav: true, isSystemBypass: false, description: 'Thông báo kết quả duyệt 4 mắt, cảnh báo dịch hại mùa vụ và hạn mức AI.' },

    // --- Nhóm Kiểm duyệt (Từ expert trở lên) ---
    { code: 'P39', title: 'Kiểm duyệt 4 mắt (BR-06)', route: 'pages/review.html', icon: 'fact_check', order: 23, menuGroup: 'Kiểm duyệt', showInNav: true, isSystemBypass: false, description: 'Hàng đợi thẩm định chuyên môn độc lập hai bước, chống tự duyệt.' },
    { code: 'P40', title: 'Xung đột lợi ích & Khiếu nại 24h', route: 'pages/conflict.html', icon: 'gavel', order: 24, menuGroup: 'Kiểm duyệt', showInNav: true, isSystemBypass: false, description: 'Xử lý khai báo COI, tranh chấp định danh và khiếu nại tọa độ nhạy cảm.' },

    // --- Nhóm Cộng đồng ---
    { code: 'P28', title: 'Cộng đồng & Mạng trạm vùng', route: 'pages/community.html', icon: 'groups', order: 25, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Kết nối nhà nghiên cứu, cộng tác viên thực địa và trạm quan trắc ĐBSCL.' },
    { code: 'P29', title: 'Sự kiện BioBlitz thực địa', route: 'pages/events.html', icon: 'event', order: 26, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Lịch trình khảo sát đa dạng sinh học cộng đồng tại các vườn quốc gia.' },
    { code: 'P30', title: 'Học tập, Quiz & Thuật ngữ', route: 'pages/learn.html', icon: 'school', order: 27, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Bài học tương tác, trắc nghiệm phân biệt loài và bảng thuật ngữ chuẩn.' },
    { code: 'P31', title: 'Mạng lưới trạm & Cảm biến', route: 'pages/stations.html', icon: 'sensors', order: 28, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Trạng thái các trạm thực địa, bẫy đèn tự động và nút Jetson Orin Nano.' },
    { code: 'P32', title: 'Tin tức mùa vụ & Dịch hại', route: 'pages/news.html', icon: 'newspaper', order: 29, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Bản tin sinh thái theo mùa nước nổi và khuyến cáo phòng trừ tổng hợp IPM.' },

    // --- Nhóm Viện & Quản trị ---
    { code: 'P33', title: 'Cổng Viện Nghiên cứu', route: 'pages/institute.html', icon: 'account_balance', order: 30, menuGroup: 'Viện & Quản trị', showInNav: true, isSystemBypass: false, description: 'Cơ cấu tổ chức viện, hội đồng khoa học, đạo đức dữ liệu và lộ trình bàn giao.' },
    { code: 'P41', title: 'Bảng điều khiển Quản trị', route: 'pages/portal.html', icon: 'dashboard', order: 31, menuGroup: 'Viện & Quản trị', showInNav: true, isSystemBypass: false, description: 'Tổng quan KPI vận hành, tiến độ kiểm duyệt SLA và giám sát hai nhánh USE/Monitor.' },
    { code: 'P42', title: 'Giám sát AI Quota & Chi phí', route: 'pages/quota-ai.html', icon: 'monitoring', order: 32, menuGroup: 'Viện & Quản trị', showInNav: true, isSystemBypass: false, description: 'Kiểm soát ngân sách API 1 triệu/tháng, bộ định tuyến YOLO/Vision/LLM và cache.' },
    { code: 'P43', title: 'Nhật ký kiểm toán Audit Log', route: 'pages/audit-log.html', icon: 'history_edu', order: 33, menuGroup: 'Viện & Quản trị', showInNav: true, isSystemBypass: false, description: 'Nhật ký bất biến toàn bộ thao tác phân quyền, phê duyệt và truy xuất nhạy cảm.' },
    { code: 'P36', title: 'Ma trận phân quyền RBAC + ABAC', route: 'pages/rbac-matrix.html', icon: 'admin_panel_settings', order: 34, menuGroup: 'Viện & Quản trị', showInNav: true, isSystemBypass: false, description: 'Cấu hình bảng RolePages, ABAC vùng/loài và quyền chức năng theo Viện trưởng.' },

    // --- Nhóm publicAuth & Hệ thống (15 Auth + 3 System = 18 trang) ---
    { code: 'P19', title: 'Đăng nhập tài khoản', route: 'pages/login.html', icon: 'login', order: 35, menuGroup: 'publicAuth', showInNav: true, isSystemBypass: true, description: 'Đăng nhập bằng email/mật khẩu hoặc chuyển nhanh vai trò kiểm thử.' },
    { code: 'P20', title: 'Đăng nhập Email OTP', route: 'pages/login-email-otp.html', icon: 'mark_email_read', order: 36, menuGroup: 'publicAuth', showInNav: false, isSystemBypass: true, description: 'Xác thực đăng nhập nhanh bằng mã OTP 6 chữ số gửi qua email.' },
    { code: 'P21', title: 'Đăng nhập Số điện thoại OTP', route: 'pages/login-phone-otp.html', icon: 'sms', order: 37, menuGroup: 'publicAuth', showInNav: false, isSystemBypass: true, description: 'Xác thực đăng nhập bằng SMS OTP cho cộng tác viên thực địa.' },
    { code: 'P22', title: 'Đăng ký thành viên', route: 'pages/register.html', icon: 'person_add', order: 38, menuGroup: 'publicAuth', showInNav: true, isSystemBypass: true, description: 'Tạo tài khoản thành viên mới (mặc định cấp quyền thành viên tra cứu & đóng góp).' },
    { code: 'P23', title: 'Đăng ký qua Email OTP', route: 'pages/register-email-otp.html', icon: 'outgoing_mail', order: 39, menuGroup: 'publicAuth', showInNav: false, isSystemBypass: true, description: 'Hoàn tất đăng ký tài khoản bằng xác thực email.' },
    { code: 'P24', title: 'Đăng ký qua SĐT OTP', route: 'pages/register-phone-otp.html', icon: 'phonelink_lock', order: 40, menuGroup: 'publicAuth', showInNav: false, isSystemBypass: true, description: 'Hoàn tất đăng ký tài khoản bằng số điện thoại thực địa.' },
    { code: 'P25', title: 'Quên mật khẩu', route: 'pages/forgot-password.html', icon: 'lock_reset', order: 41, menuGroup: 'publicAuth', showInNav: false, isSystemBypass: true, description: 'Khôi phục quyền truy cập tài khoản.' },
    { code: 'P26', title: 'Khôi phục mật khẩu Email OTP', route: 'pages/forgot-email-otp.html', icon: 'mail_lock', order: 42, menuGroup: 'publicAuth', showInNav: false, isSystemBypass: true, description: 'Xác nhận mã OTP khôi phục qua email.' },
    { code: 'P27', title: 'Khôi phục mật khẩu SĐT OTP', route: 'pages/forgot-phone-otp.html', icon: 'password', order: 43, menuGroup: 'publicAuth', showInNav: false, isSystemBypass: true, description: 'Xác nhận mã OTP khôi phục qua tin nhắn SMS.' },
    { code: 'P44', title: 'Đã gửi liên kết khôi phục', route: 'pages/forgot-sent.html', icon: 'mark_email_unread', order: 44, menuGroup: 'publicAuth', showInNav: false, isSystemBypass: true, description: 'Thông báo đã gửi hướng dẫn đặt lại mật khẩu an toàn.' },
    { code: 'P45', title: 'Xác minh danh tính · Bước 1', route: 'pages/verify-identity.html', icon: 'verified_user', order: 45, menuGroup: 'publicAuth', showInNav: true, isSystemBypass: true, description: 'Chọn vai trò học thuật/trạm vùng để nâng hạng cộng tác viên hoặc chuyên gia.' },
    { code: 'P46', title: 'Xác minh danh tính · Bước 2', route: 'pages/verify-identity-step2.html', icon: 'upload_file', order: 46, menuGroup: 'publicAuth', showInNav: false, isSystemBypass: true, description: 'Tải minh chứng đơn vị công tác, công trình hoặc thẻ sinh viên/giảng viên.' },
    { code: 'P47', title: 'Xác minh danh tính · Bước 3', route: 'pages/verify-identity-step3.html', icon: 'assignment_turned_in', order: 47, menuGroup: 'publicAuth', showInNav: false, isSystemBypass: true, description: 'Ký cam kết đạo đức dữ liệu, bảo vệ tọa độ nhạy cảm và khai báo COI.' },
    { code: 'P48', title: 'Xác minh mã OTP', route: 'pages/verify-otp.html', icon: 'pin', order: 48, menuGroup: 'publicAuth', showInNav: false, isSystemBypass: true, description: 'Nhập mã xác thực 6 chữ số chung cho các luồng đăng ký và đổi mật khẩu.' },

    // --- Trang mở rộng siêu cấp P49+ ---
    { code: 'P49', title: "Tìm kiếm toàn cục", route: 'pages/search.html', icon: 'eco', order: 149, menuGroup: "Tra cứu", showInNav: true, isSystemBypass: false, minRole: 'guest', description: "Tìm loài, tên Latin, tỉnh, sinh cảnh, tài liệu và page được phép theo Navigation Manifest." },
    { code: 'P50', title: "Sơ đồ trang", route: 'pages/sitemap.html', icon: 'eco', order: 150, menuGroup: "Tra cứu", showInNav: true, isSystemBypass: false, minRole: 'guest', description: "Toàn bộ page theo nhóm, role và trạng thái; page không quyền không xuất hiện trong menu của role đó." },
    { code: 'P51', title: "Bộ sưu tập của tôi", route: 'pages/collections.html', icon: 'eco', order: 151, menuGroup: "Đóng góp", showInNav: true, isSystemBypass: false, minRole: 'member', description: "Lưu loài, quan sát, tài liệu và bộ lọc yêu thích để dùng lại trong học tập, thực địa và nghiên cứu." },
    { code: 'P52', title: "Quan sát của tôi", route: 'pages/my-observations.html', icon: 'eco', order: 152, menuGroup: "Đóng góp", showInNav: true, isSystemBypass: false, minRole: 'member', description: "Theo dõi bản ghi đã gửi, trạng thái duyệt bốn mắt, yêu cầu bổ sung và lịch sử chỉnh sửa." },
    { code: 'P53', title: "Sổ tay thực địa", route: 'pages/field-notebook.html', icon: 'eco', order: 153, menuGroup: "Đóng góp", showInNav: true, isSystemBypass: false, minRole: 'member', description: "Ghi nhanh quan sát, tuyến khảo sát, thời tiết, mực nước và đồng bộ khi có mạng." },
    { code: 'P54', title: "Thành tựu và huy hiệu", route: 'pages/achievements.html', icon: 'eco', order: 154, menuGroup: "Cộng đồng", showInNav: true, isSystemBypass: false, minRole: 'member', description: "Ghi nhận đóng góp chất lượng, chuyên môn theo nhóm loài và hoạt động trạm vùng." },
    { code: 'P55', title: "Chi tiết duyệt bốn mắt", route: 'pages/review-detail.html', icon: 'eco', order: 155, menuGroup: "Kiểm duyệt", showInNav: true, isSystemBypass: false, minRole: 'expert', description: "Hai reviewer độc lập, ẩn danh lẫn nhau, biên tập viên quyết định, cấm tự duyệt." },
    { code: 'P56', title: "Model registry", route: 'pages/model-registry.html', icon: 'eco', order: 156, menuGroup: "AI & Dữ liệu", showInNav: true, isSystemBypass: false, minRole: 'guest', description: "Danh mục model YOLO, vision, embedding và LLM với model card, phiên bản, giới hạn và chi phí." },
    { code: 'P57', title: "Dashboard siêu dữ liệu", route: 'pages/superdata-dashboard.html', icon: 'eco', order: 157, menuGroup: "Viện & Quản trị", showInNav: true, isSystemBypass: false, minRole: 'admin', description: "Giám sát USE và Monitor: người dùng, đóng góp, chất lượng, AI, quota, cảnh báo và audit." },
    { code: 'P58', title: "KPI vận hành", route: 'pages/kpi.html', icon: 'eco', order: 158, menuGroup: "Viện & Quản trị", showInNav: true, isSystemBypass: false, minRole: 'admin', description: "Chỉ số hoàn thiện ĐBSCL, SLA duyệt, chất lượng dữ liệu, độ phủ tỉnh và hiệu quả AI." },
    { code: 'P59', title: "Hội đồng khoa học", route: 'pages/council.html', icon: 'eco', order: 159, menuGroup: "Viện & Quản trị", showInNav: true, isSystemBypass: false, minRole: 'guest', description: "Cơ cấu hội đồng, phòng nghiên cứu, đạo đức dữ liệu, nhiệm kỳ và quyết định công khai." },
    { code: 'P60', title: "Đối tác và hợp tác", route: 'pages/partners.html', icon: 'eco', order: 160, menuGroup: "Viện & Quản trị", showInNav: true, isSystemBypass: false, minRole: 'guest', description: "Lộ trình hợp tác viện, trường, cơ quan, GBIF, iNaturalist và tổ chức quốc tế sau giai đoạn 1." },
    { code: 'P61', title: "Báo cáo và xuất bản", route: 'pages/reports.html', icon: 'eco', order: 161, menuGroup: "Viện & Quản trị", showInNav: true, isSystemBypass: false, minRole: 'admin', description: "Báo cáo tháng, quý, dataset DOI, chất lượng dữ liệu và hồ sơ chuyển giao Viện Nghiên cứu." },
    { code: 'P62', title: "Danh mục PageFunctions", route: 'pages/page-functions.html', icon: 'eco', order: 162, menuGroup: "Viện & Quản trị", showInNav: true, isSystemBypass: false, minRole: 'admin', description: "Quyền từng nút nhạy cảm: duyệt, xóa, xuất dữ liệu, xem tọa độ thật và quản trị quota." },
    { code: 'P63', title: "Ủy quyền ABAC", route: 'pages/abac-delegation.html', icon: 'eco', order: 163, menuGroup: "Viện & Quản trị", showInNav: true, isSystemBypass: false, minRole: 'director', description: "Gán role kèm vùng, nhóm loài, mức tọa độ và thời hạn; mọi thay đổi ghi audit log." },
    { code: 'P64', title: "Thuật ngữ", route: 'pages/glossary.html', icon: 'eco', order: 164, menuGroup: "Tra cứu", showInNav: true, isSystemBypass: false, minRole: 'guest', description: "Từ điển song ngữ sinh học, dữ liệu, AI và quản trị Viện Nghiên cứu." },
    { code: 'P65', title: "Chuẩn Darwin Core", route: 'pages/darwin-core.html', icon: 'eco', order: 165, menuGroup: "AI & Dữ liệu", showInNav: true, isSystemBypass: false, minRole: 'guest', description: "Ánh xạ trường dữ liệu loài, quan sát, mẫu vật, địa điểm, sự kiện và giấy phép theo Darwin Core." },
    { code: 'P66', title: "Pháp lý và tuân thủ", route: 'pages/legal.html', icon: 'eco', order: 166, menuGroup: "Viện & Quản trị", showInNav: true, isSystemBypass: false, minRole: 'guest', description: "Khung pháp lý Việt Nam về dữ liệu cá nhân, an ninh mạng, sở hữu trí tuệ, đa dạng sinh học và trẻ em online." },
    { code: 'P67', title: "Điều khoản sử dụng", route: 'pages/terms.html', icon: 'eco', order: 167, menuGroup: "Viện & Quản trị", showInNav: true, isSystemBypass: false, minRole: 'guest', description: "Điều khoản tài khoản, đóng góp, kiểm duyệt, AI, trách nhiệm và xử lý vi phạm." },
    { code: 'P68', title: "Chính sách riêng tư", route: 'pages/privacy.html', icon: 'eco', order: 168, menuGroup: "Viện & Quản trị", showInNav: true, isSystemBypass: false, minRole: 'guest', description: "Dữ liệu thu thập, siêu dữ liệu, đồng ý, ẩn danh, lưu trữ, chia sẻ và quyền yêu cầu xóa." },
    { code: 'P69', title: "Liên hệ", route: 'pages/contact.html', icon: 'eco', order: 169, menuGroup: "Cộng đồng", showInNav: true, isSystemBypass: false, minRole: 'guest', description: "Kênh liên hệ vận hành, khoa học, dữ liệu, bảo mật và đối tác." },
    { code: 'P70', title: "Trợ giúp", route: 'pages/help.html', icon: 'eco', order: 170, menuGroup: "Cộng đồng", showInNav: true, isSystemBypass: false, minRole: 'guest', description: "Hướng dẫn tra cứu, đóng góp, nhận diện ảnh, duyệt, offline và quyền theo role." },
    { code: 'P71', title: "Trạng thái hệ thống", route: 'pages/system-status.html', icon: 'eco', order: 171, menuGroup: "Viện & Quản trị", showInNav: true, isSystemBypass: false, minRole: 'guest', description: "Tình trạng web, API, AI router, Jetson, database, đồng bộ và sự cố đang xử lý." },
    { code: 'P72', title: "Nhật ký thay đổi", route: 'pages/changelog.html', icon: 'eco', order: 172, menuGroup: "Viện & Quản trị", showInNav: true, isSystemBypass: false, minRole: 'guest', description: "Phiên bản giao diện, dữ liệu, model, API và chính sách theo thời gian." },
    { code: 'P73', title: "Giấy phép dữ liệu", route: 'pages/data-license.html', icon: 'eco', order: 173, menuGroup: "AI & Dữ liệu", showInNav: true, isSystemBypass: false, minRole: 'guest', description: "Quyền hiển thị, xuất, huấn luyện và thương mại tách riêng theo từng bản ghi." },
    { code: 'P74', title: "Khả năng tiếp cận", route: 'pages/accessibility.html', icon: 'eco', order: 174, menuGroup: "Cộng đồng", showInNav: true, isSystemBypass: false, minRole: 'guest', description: "WCAG AA, bàn phím, focus, giảm chuyển động, chữ lớn và nội dung thay thế cho ảnh/bản đồ." },
    { code: 'P75', title: "13 tỉnh Đồng bằng sông Cửu Long", route: 'pages/provinces.html', icon: 'eco', order: 175, menuGroup: "Tra cứu", showInNav: true, isSystemBypass: false, minRole: 'guest', description: "Cổng nội dung theo tỉnh, sinh cảnh, trạm vùng, mùa vụ và loài đại diện đã duyệt." },
    { code: 'P76', title: "Phòng nghiên cứu", route: 'pages/research-rooms.html', icon: 'eco', order: 176, menuGroup: "Viện & Quản trị", showInNav: true, isSystemBypass: false, minRole: 'guest', description: "Phòng côn trùng, thực vật, bệnh cây, thiên địch, dữ liệu và AI." },
    { code: 'P77', title: "Đào tạo", route: 'pages/training.html', icon: 'eco', order: 177, menuGroup: "Cộng đồng", showInNav: true, isSystemBypass: false, minRole: 'guest', description: "Chương trình chuyên gia, trạm vùng, trường học và cộng tác viên thực địa." },
    { code: 'P78', title: "Quy tắc cộng đồng", route: 'pages/community-rules.html', icon: 'eco', order: 178, menuGroup: "Cộng đồng", showInNav: true, isSystemBypass: false, minRole: 'guest', description: "Tôn trọng, nguồn, không lộ tọa độ nhạy cảm, không mạo danh và xử lý vi phạm." },
    { code: 'P79', title: "Kiểm duyệt cộng đồng", route: 'pages/moderation.html', icon: 'eco', order: 179, menuGroup: "Kiểm duyệt", showInNav: true, isSystemBypass: false, minRole: 'expert', description: "Hàng đợi báo cáo, spam, mạo danh, nội dung sai và khiếu nại." },
    { code: 'P80', title: "Chất lượng dữ liệu", route: 'pages/data-quality.html', icon: 'eco', order: 180, menuGroup: "AI & Dữ liệu", showInNav: true, isSystemBypass: false, minRole: 'admin', description: "Quy tắc thiếu nguồn, trùng lặp, tọa độ bất thường, giấy phép và độ đầy đủ Darwin Core." },
    { code: 'P81', title: "AI router", route: 'pages/ai-router.html', icon: 'eco', order: 181, menuGroup: "AI & Dữ liệu", showInNav: true, isSystemBypass: false, minRole: 'admin', description: "Điều phối YOLO local, vision API và LLM theo độ tin cậy, chi phí, độ trễ và riêng tư." },
    { code: 'P82', title: "Sao lưu và phục hồi", route: 'pages/backup-restore.html', icon: 'eco', order: 182, menuGroup: "Viện & Quản trị", showInNav: true, isSystemBypass: false, minRole: 'admin', description: "Backup database/media, kiểm tra khôi phục, RPO/RTO và diễn tập chuyển giao." },
    { code: 'P83', title: "Cài đặt tài khoản", route: 'pages/settings.html', icon: 'eco', order: 183, menuGroup: "Đóng góp", showInNav: true, isSystemBypass: false, minRole: 'member', description: "Ngôn ngữ, giao diện, thông báo, riêng tư, phiên đăng nhập và xuất dữ liệu cá nhân." },
    { code: 'P84', title: "Tìm kiếm đã lưu", route: 'pages/saved-searches.html', icon: 'eco', order: 184, menuGroup: "Đóng góp", showInNav: true, isSystemBypass: false, minRole: 'member', description: "Lưu bộ lọc loài, tỉnh, sinh cảnh, mùa vụ và nhận cảnh báo bản ghi mới đã duyệt." },
    { code: 'P85', title: "Tải xuống của tôi", route: 'pages/downloads.html', icon: 'eco', order: 185, menuGroup: "Đóng góp", showInNav: true, isSystemBypass: false, minRole: 'member', description: "Lịch sử dataset, báo cáo, ảnh được phép và liên kết hết hạn." },
    { code: 'P86', title: "Khóa API của tôi", route: 'pages/api-keys.html', icon: 'eco', order: 186, menuGroup: "AI & Dữ liệu", showInNav: true, isSystemBypass: false, minRole: 'member', description: "Tạo, thu hồi và giới hạn khóa API theo scope, quota và audit." },
    { code: 'P87', title: "Tổ chức và trạm vùng", route: 'pages/organization.html', icon: 'eco', order: 187, menuGroup: "Cộng đồng", showInNav: true, isSystemBypass: false, minRole: 'member', description: "Quản lý trường, viện, trạm vùng, thành viên và phạm vi đóng góp." },
    { code: 'P88', title: "Tình nguyện viên", route: 'pages/volunteer.html', icon: 'eco', order: 188, menuGroup: "Cộng đồng", showInNav: true, isSystemBypass: false, minRole: 'guest', description: "Đăng ký khảo sát, BioBlitz, số hóa tiêu bản và kiểm tra dữ liệu." },
    { code: 'P89', title: "Giới thiệu Biosphere", route: 'pages/about.html', icon: 'eco', order: 189, menuGroup: "Tra cứu", showInNav: true, isSystemBypass: false, minRole: 'guest', description: "Tầm nhìn ĐBSCL, Việt Nam, quốc gia xung quanh và mô hình Viện Nghiên cứu." },
    { code: 'P90', title: "Lộ trình phát triển", route: 'pages/roadmap.html', icon: 'eco', order: 190, menuGroup: "Viện & Quản trị", showInNav: true, isSystemBypass: false, minRole: 'guest', description: "M0 nền tảng tới M5 hoàn thiện ĐBSCL và diễn tập bàn giao Viện." },
    { code: 'P91', title: "Câu hỏi thường gặp", route: 'pages/faq.html', icon: 'eco', order: 191, menuGroup: "Cộng đồng", showInNav: true, isSystemBypass: false, minRole: 'guest', description: "Giải đáp tra cứu, đóng góp, AI, tọa độ, giấy phép và role." },

    { code: 'P92', title: "Hàng đợi duyệt", route: 'pages/review-queue.html', icon: 'eco', order: 192, menuGroup: "Kiểm duyệt", showInNav: true, isSystemBypass: false, minRole: 'expert', description: "Triage, nhận việc, gán reviewer, SLA và ưu tiên loài nhạy cảm trước chi tiết bốn mắt." },
    { code: 'P93', title: "Dashboard metadata", route: 'pages/metadata-dashboard.html', icon: 'eco', order: 193, menuGroup: "Viện & Quản trị", showInNav: true, isSystemBypass: false, minRole: 'admin', description: "Độ đầy đủ EAV, Darwin Core, provenance, DOI và chất lượng tọa độ." },
    { code: 'P94', title: "Uptime & lịch sử sự cố", route: 'pages/status.html', icon: 'eco', order: 194, menuGroup: "Viện & Quản trị", showInNav: true, isSystemBypass: false, minRole: 'guest', description: "Uptime web, API, database, AI router, Jetson và lịch sử sự cố." },
    { code: 'P95', title: "Danh sách ủy quyền ABAC", route: 'pages/abac-delegations.html', icon: 'eco', order: 195, menuGroup: "Viện & Quản trị", showInNav: true, isSystemBypass: false, minRole: 'director', description: "Ủy quyền đang hiệu lực, sắp hết hạn, gia hạn, thu hồi và audit." },
    // --- Trang trạng thái hệ thống ---
    { code: 'S01', title: '403 · Không có quyền tải trang', route: 'pages/403.html', icon: 'gpp_bad', order: 49, menuGroup: 'publicAuth', showInNav: false, isSystemBypass: true, description: 'Từ chối tải trang theo mô hình Zero-Load Navigation khi Allowed = false.' },
    { code: 'S02', title: '404 · Không tìm thấy trang', route: 'pages/404.html', icon: 'search_off', order: 50, menuGroup: 'publicAuth', showInNav: false, isSystemBypass: true, description: 'Đường dẫn hoặc mã tiêu bản không tồn tại trong kho dữ liệu.' },
    { code: 'S03', title: 'Ngoại tuyến thực địa (PWA)', route: 'pages/offline.html', icon: 'cloud_off', order: 51, menuGroup: 'publicAuth', showInNav: false, isSystemBypass: true, description: 'Chế độ ghi nhận thực địa khi mất kết nối mạng tại vùng sâu ĐBSCL.' }
  ];

  // BẢNG 2: Roles (5 vai trò chuẩn)
  var ROLES = [
    {
      id: 'guest',
      level: 0,
      name: 'Khách (Công chúng)',
      shortName: 'Khách',
      badge: 'PUBLIC · BR-02',
      description: 'Chỉ xem nội dung đã duyệt công khai; tọa độ loài Sách Đỏ tự động làm mờ lưới 5×5 km.'
    },
    {
      id: 'member',
      level: 1,
      name: 'Thành viên & CTV thực địa',
      shortName: 'Thành viên',
      badge: 'USE · ĐÓNG GÓP',
      description: 'Được gửi quan sát thực địa, đề xuất chỉnh sửa hồ sơ loài dạng nháp, theo dõi thông báo và xuất dữ liệu cơ bản.'
    },
    {
      id: 'expert',
      level: 2,
      name: 'Chuyên gia kiểm duyệt',
      shortName: 'Chuyên gia',
      badge: '4-EYES · ABAC',
      description: 'Thẩm định khoa học 4 mắt (BR-06), xử lý xung đột lợi ích 24h và xem tọa độ WGS84 gốc trong phạm vi vùng/nhóm loài được giao.'
    },
    {
      id: 'admin',
      level: 3,
      name: 'Quản trị viên hệ thống',
      shortName: 'Quản trị',
      badge: 'OPS · AUDIT',
      description: 'Vận hành bảng điều khiển viện, kiểm soát AI Quota & chi phí, tra cứu Audit Log bất biến; chưa mở khóa Ma trận RBAC mặc định.'
    },
    {
      id: 'director',
      level: 4,
      name: 'Viện trưởng (Toàn quyền)',
      shortName: 'Viện trưởng',
      badge: 'SYSTEM · TOÀN QUYỀN',
      description: 'Chủ thể vận hành tối cao: mở khóa toàn bộ 98 trang và trực tiếp bật/tắt ma trận RolePages + ABAC theo thời gian thực.'
    }
  ];

  // BẢNG 4: UserRoles (Hồ sơ mẫu + thuộc tính ABAC)
  var USER_ROLES = [
    {
      userId: 'U-GUEST-00',
      fullName: 'Khách tham quan ĐBSCL',
      email: 'khach@biosphere-wiki.vn',
      roleId: 'guest',
      title: 'Người tra cứu công khai',
      station: 'Cổng tra cứu mở',
      regionScope: '13 tỉnh ĐBSCL (Che tọa độ nhạy cảm)',
      taxonScope: 'Chỉ loài đã duyệt (BR-02)',
      coordPolicy: 'Làm mờ 5×5 km với loài VU/EN/CR',
      delegationExpiry: 'Không áp dụng',
      coiDeclared: false
    },
    {
      userId: 'U-MEM-104',
      fullName: 'Nguyễn Minh Khoa',
      email: 'khoa.nguyen@ctu.edu.vn',
      roleId: 'member',
      title: 'Cộng tác viên thực địa',
      station: 'Trạm Cần Thơ – Hậu Giang',
      regionScope: 'Cần Thơ · Hậu Giang · Vĩnh Long',
      taxonScope: 'Côn trùng ruộng lúa & Thực vật ngập nước',
      coordPolicy: 'Gửi GPS gốc (ẩn khi xuất bản nếu nhạy cảm)',
      delegationExpiry: '2027-06-30',
      coiDeclared: true
    },
    {
      userId: 'U-EXP-021',
      fullName: 'TS. Lê Thị Thảo Nguyên',
      email: 'thaonguyen.le@vien-sinhhoc.vn',
      roleId: 'expert',
      title: 'Chuyên gia Côn trùng & Thực vật',
      station: 'Phòng Nghiên cứu ĐBSCL · An Giang',
      regionScope: 'An Giang · Đồng Tháp · Kiên Giang (ABAC)',
      taxonScope: 'Insecta (Côn trùng) & Plantae bản địa',
      coordPolicy: 'Xem WGS84 chính xác trong phạm vi ABAC',
      delegationExpiry: '2027-12-31 (Ủy quyền 365 ngày)',
      coiDeclared: true
    },
    {
      userId: 'U-ADM-008',
      fullName: 'ThS. Trần Quốc Bảo',
      email: 'quocbao.tran@biosphere-wiki.vn',
      roleId: 'admin',
      title: 'Data Steward & Quản trị vận hành',
      station: 'Trung tâm Dữ liệu Sinh quyển ĐBSCL',
      regionScope: 'Toàn ĐBSCL (13 tỉnh)',
      taxonScope: 'Toàn bộ nhóm sinh vật & Dataset DOI',
      coordPolicy: 'Xem WGS84 gốc + Kiểm soát xuất DwC-A',
      delegationExpiry: '2027-09-30',
      coiDeclared: true
    },
    {
      userId: 'U-DIR-001',
      fullName: 'PGS.TS. Võ Hoàng Trí',
      email: 'vientruong@biosphere-wiki.vn',
      roleId: 'director',
      title: 'Viện trưởng · Chủ thể vận hành GĐ1',
      station: 'Ban Lãnh đạo Viện Nghiên cứu ĐBSCL',
      regionScope: 'Toàn ĐBSCL & Đối tác Quốc tế (GBIF)',
      taxonScope: 'Toàn bộ hệ thống (98 trang & RBAC)',
      coordPolicy: 'Toàn quyền truy xuất & cấu hình ẩn tọa độ',
      delegationExpiry: 'Nhiệm kỳ Giai đoạn 1 (2026–2030)',
      coiDeclared: true
    }
  ];

  // Danh sách trang bị chặn mặc định theo từng vai trò (tối ưu bảo trì, sinh ra đủ RolePages)
  var DENIED_BY_ROLE = {
    guest: ['P34', 'P35', 'P37', 'P38', 'P39', 'P40', 'P41', 'P42', 'P43', 'P36'],
    member: ['P39', 'P40', 'P41', 'P42', 'P43', 'P36'],
    expert: ['P41', 'P42', 'P43', 'P36'],
    admin: ['P36'],
    director: []
  };

  function buildDefaultRolePages() {
    var matrix = {};
    ROLES.forEach(function (role) {
      var rid = role.id;
      var denied = DENIED_BY_ROLE[rid] || [];
      matrix[rid] = {};
      PAGES.forEach(function (p) {
        var roleLevel = { guest: 0, member: 1, expert: 2, admin: 3, director: 4 };
        var allowed = denied.indexOf(p.code) === -1 && (!p.minRole || roleLevel[rid] >= roleLevel[p.minRole]);
        var isContribPage = (p.code === 'P34' || p.code === 'P35');
        var isReviewPage = (p.code === 'P39' || p.code === 'P40');
        var isAdminPage = (p.code === 'P41' || p.code === 'P42' || p.code === 'P43' || p.code === 'P36');
        var isDataPage = (p.code === 'P16' || p.code === 'P17' || p.code === 'P18');

        matrix[rid][p.code] = {
          allowed: allowed,
          view: allowed,
          create: allowed && (isContribPage && (rid === 'member' || rid === 'expert' || rid === 'admin' || rid === 'director')),
          edit: allowed && ((isContribPage && rid !== 'guest') || (isAdminPage && (rid === 'admin' || rid === 'director'))),
          delete: allowed && (rid === 'admin' || rid === 'director') && (isContribPage || isAdminPage),
          approve: allowed && isReviewPage && (rid === 'expert' || rid === 'admin' || rid === 'director'),
          exportData: allowed && (isDataPage || isAdminPage || p.code === 'P12') && rid !== 'guest'
        };
      });
    });
    return matrix;
  }

  // BẢNG 5: PageFunctions (Quyền nút chức năng gắn [data-rbac-func="..."])
  var DEFAULT_PAGE_FUNCTIONS = [
    {
      code: 'F_VIEW_EXACT_GPS',
      pageCode: 'P07',
      title: 'Xem tọa độ WGS84 chính xác (loài nhạy cảm)',
      description: 'Hiển thị tọa độ gốc không làm mờ 5×5 km đối với loài thuộc Sách Đỏ IUCN (VU/EN/CR).',
      abacRule: 'Giới hạn theo vùng ABAC & cam kết bảo mật tọa độ',
      roles: { guest: false, member: false, expert: true, admin: true, director: true }
    },
    {
      code: 'F_SUBMIT_OBSERVATION',
      pageCode: 'P34',
      title: 'Gửi quan sát thực địa mới',
      description: 'Tạo bản ghi quan sát kèm ảnh và tọa độ gửi vào hàng đợi kiểm duyệt 4 mắt.',
      abacRule: 'Yêu cầu tài khoản đã xác thực tối thiểu Member',
      roles: { guest: false, member: true, expert: true, admin: true, director: true }
    },
    {
      code: 'F_EDIT_SPECIES',
      pageCode: 'P35',
      title: 'Đề xuất cập nhật hồ sơ loài (EAV)',
      description: 'Chỉnh sửa mô tả hình thái, sinh thái và bổ sung trích dẫn DOI dạng nháp.',
      abacRule: 'Không tự duyệt thay đổi của chính mình (BR-06)',
      roles: { guest: false, member: true, expert: true, admin: true, director: true }
    },
    {
      code: 'F_APPROVE_4EYES',
      pageCode: 'P39',
      title: 'Phê duyệt / Trả lại hồ sơ (4 mắt BR-06)',
      description: 'Xác nhận xuất bản công khai (BR-02) hoặc từ chối kèm lý do bắt buộc.',
      abacRule: 'Chuyên gia đúng nhóm loài & không trùng tác giả bài',
      roles: { guest: false, member: false, expert: true, admin: true, director: true }
    },
    {
      code: 'F_RESOLVE_CONFLICT',
      pageCode: 'P40',
      title: 'Xử lý xung đột lợi ích & Khiếu nại 24h',
      description: 'Chốt phương án giải quyết tranh chấp định danh hoặc ẩn khẩn cấp tọa độ.',
      abacRule: 'Yêu cầu khai báo COI hợp lệ trong năm hiện tại',
      roles: { guest: false, member: false, expert: true, admin: true, director: true }
    },
    {
      code: 'F_EXPORT_DWC',
      pageCode: 'P16',
      title: 'Xuất gói dữ liệu Darwin Core / GeoJSON',
      description: 'Tải bộ dữ liệu chuẩn GBIF kèm metadata nguồn gốc provenance và giấy phép CC.',
      abacRule: 'Tự động ẩn tọa độ loài nhạy cảm nếu xuất ở mức phổ thông',
      roles: { guest: false, member: true, expert: true, admin: true, director: true }
    },
    {
      code: 'F_MANAGE_QUOTA',
      pageCode: 'P42',
      title: 'Điều chỉnh trần AI Quota & Bộ định tuyến',
      description: 'Cấu hình ngưỡng 50/80/95% ngân sách API và ưu tiên nhánh YOLO Jetson local.',
      abacRule: 'Chỉ Quản trị hệ thống và Viện trưởng',
      roles: { guest: false, member: false, expert: false, admin: true, director: true }
    },
    {
      code: 'F_EXPORT_AUDIT',
      pageCode: 'P43',
      title: 'Trích xuất Audit Log bất biến',
      description: 'Kết xuất lịch sử phân quyền và kiểm duyệt phục vụ kiểm toán độc lập.',
      abacRule: 'Chỉ đọc (Append-only), không cho phép sửa xóa nhật ký',
      roles: { guest: false, member: false, expert: false, admin: true, director: true }
    },
    {
      code: 'F_TOGGLE_RBAC',
      pageCode: 'P36',
      title: 'Bật / tắt ma trận RolePages & ABAC',
      description: 'Thay đổi quyền truy cập từng trang và chức năng theo thời gian thực.',
      abacRule: 'Đặc quyền mặc định chỉ dành cho Viện trưởng (Director)',
      roles: { guest: false, member: false, expert: false, admin: false, director: true }
    },
    {
      code: 'F_GRANT_ROLE',
      pageCode: 'P36',
      title: 'Cấp / thu hồi vai trò nội bộ có thời hạn',
      description: 'Phê duyệt nâng hạng chuyên gia theo vùng ĐBSCL, nhóm loài và hạn ủy quyền.',
      abacRule: 'Ghi nhận bắt buộc vào Audit Log bất biến',
      roles: { guest: false, member: false, expert: false, admin: false, director: true }
    },
    { code: 'F_MANAGE_API_KEY', pageCode: 'P83', title: 'Quản lý khóa API', description: 'Tạo/thu hồi khóa theo scope và quota.', abacRule: 'Chủ tài khoản', roles: { guest: false, member: true, expert: true, admin: true, director: true } },
    { code: 'F_PUBLISH_DATASET', pageCode: 'P16', title: 'Phát hành dataset', description: 'Phát hành DwC-A có DOI và giấy phép.', abacRule: 'Data steward', roles: { guest: false, member: false, expert: false, admin: true, director: true } },
    { code: 'F_ROLLBACK_MODEL', pageCode: 'P56', title: 'Rollback model', description: 'Quay lại phiên bản model an toàn.', abacRule: 'Admin AI', roles: { guest: false, member: false, expert: false, admin: true, director: true } },
    { code: 'F_MODERATE_COMMUNITY', pageCode: 'P79', title: 'Kiểm duyệt cộng đồng', description: 'Xử lý báo cáo và khiếu nại.', abacRule: 'Expert trở lên', roles: { guest: false, member: false, expert: true, admin: true, director: true } },
    { code: 'F_EXPORT_REPORT', pageCode: 'P61', title: 'Xuất báo cáo', description: 'Xuất PDF/CSV theo phạm vi.', abacRule: 'Admin trở lên', roles: { guest: false, member: false, expert: false, admin: true, director: true } },
    { code: 'F_REVOKE_DELEGATION', pageCode: 'P95', title: 'Thu hồi ủy quyền', description: 'Thu hồi ABAC và ghi audit.', abacRule: 'Viện trưởng', roles: { guest: false, member: false, expert: false, admin: false, director: true } }
  ];

  // Khởi tạo dữ liệu sống (được đồng bộ với localStorage)
  var RolePages = buildDefaultRolePages();
  var PageFunctions = DEFAULT_PAGE_FUNCTIONS.map(function (fn) {
    return {
      code: fn.code,
      pageCode: fn.pageCode,
      title: fn.title,
      description: fn.description,
      abacRule: fn.abacRule,
      roles: Object.assign({}, fn.roles)
    };
  });

  function readOverrides() {
    try {
      var raw = localStorage.getItem(OVERRIDES_KEY);
      if (!raw) return { rolePages: {}, functions: {} };
      var parsed = JSON.parse(raw);
      return {
        rolePages: (parsed && typeof parsed.rolePages === 'object' && parsed.rolePages) ? parsed.rolePages : {},
        functions: (parsed && typeof parsed.functions === 'object' && parsed.functions) ? parsed.functions : {}
      };
    } catch (_) {
      return { rolePages: {}, functions: {} };
    }
  }

  function writeOverrides(ov) {
    try {
      localStorage.setItem(OVERRIDES_KEY, JSON.stringify(ov));
    } catch (_) {
      // Bỏ qua nếu môi trường chặn localStorage
    }
  }

  function syncFromStorage() {
    var baseRP = buildDefaultRolePages();
    var ov = readOverrides();

    // Cập nhật in-place để các tham chiếu giữ nguyên pointer
    ROLES.forEach(function (r) {
      var rid = r.id;
      if (!RolePages[rid]) RolePages[rid] = {};
      PAGES.forEach(function (p) {
        var defPerm = baseRP[rid][p.code];
        var custom = ov.rolePages[rid] && ov.rolePages[rid][p.code];
        if (typeof custom === 'boolean') {
          RolePages[rid][p.code] = Object.assign({}, defPerm, { allowed: custom, view: custom });
        } else if (custom && typeof custom === 'object') {
          RolePages[rid][p.code] = Object.assign({}, defPerm, custom);
        } else {
          RolePages[rid][p.code] = Object.assign({}, defPerm);
        }
      });
    });

    DEFAULT_PAGE_FUNCTIONS.forEach(function (defFn, idx) {
      var target = PageFunctions[idx];
      ROLES.forEach(function (r) {
        var rid = r.id;
        var customFn = ov.functions[rid] && ov.functions[rid][defFn.code];
        target.roles[rid] = (typeof customFn === 'boolean') ? customFn : !!defFn.roles[rid];
      });
    });
  }

  syncFromStorage();

  function emitManifestChange(detail) {
    try {
      window.dispatchEvent(new CustomEvent('wiki:manifest-change', { detail: detail || {} }));
      document.dispatchEvent(new CustomEvent('wiki:manifest-change', { detail: detail || {} }));
    } catch (_) {
      // Bỏ qua nếu môi trường không hỗ trợ CustomEvent
    }
  }

  function normalizeRoleId(roleId) {
    if (window.WIKI_ROLES && typeof window.WIKI_ROLES.normalizeRole === 'function') {
      return window.WIKI_ROLES.normalizeRole(roleId);
    }
    var r = String(roleId || 'guest').trim().toLowerCase();
    return RolePages[r] ? r : 'guest';
  }

  function normalizeRouteInput(val) {
    var clean = String(val || '').trim().split('#')[0].split('?')[0].replace(/\\/g, '/');
    clean = clean.replace(/^\/+/, '');
    if (clean === '' || clean === '/') return 'index.html';
    if (clean.indexOf('/') === -1 && clean !== 'index.html' && clean.endsWith('.html')) {
      return 'pages/' + clean;
    }
    return clean;
  }

  function getPage(routeOrCode) {
    if (!routeOrCode) return null;
    var raw = String(routeOrCode).trim();
    var upper = raw.toUpperCase();
    for (var i = 0; i < PAGES.length; i++) {
      if (PAGES[i].code === upper) return PAGES[i];
    }
    var norm = normalizeRouteInput(raw);
    for (var j = 0; j < PAGES.length; j++) {
      if (PAGES[j].route === norm) return PAGES[j];
    }
    var baseName = norm.split('/').pop();
    for (var k = 0; k < PAGES.length; k++) {
      if (PAGES[k].route.split('/').pop() === baseName) return PAGES[k];
    }
    return null;
  }

  function getRoleObj(roleId) {
    var rid = normalizeRoleId(roleId);
    for (var i = 0; i < ROLES.length; i++) {
      if (ROLES[i].id === rid) return ROLES[i];
    }
    return ROLES[0];
  }

  function getUserProfile(roleId) {
    var rid = normalizeRoleId(roleId);
    for (var i = 0; i < USER_ROLES.length; i++) {
      if (USER_ROLES[i].roleId === rid) return USER_ROLES[i];
    }
    return USER_ROLES[0];
  }

  function getRolePagePermissions(roleId, routeOrCode) {
    var rid = normalizeRoleId(roleId);
    var page = getPage(routeOrCode);
    if (!page) {
      return { allowed: false, view: false, create: false, edit: false, delete: false, approve: false, exportData: false };
    }
    var perm = RolePages[rid] && RolePages[rid][page.code];
    return perm ? Object.assign({}, perm) : { allowed: false, view: false, create: false, edit: false, delete: false, approve: false, exportData: false };
  }

  function isPageAllowed(roleId, routeOrCode) {
    var page = getPage(routeOrCode);
    if (!page) return false;
    if (page.isSystemBypass) return true;
    var perm = getRolePagePermissions(roleId, page.code);
    return !!perm.allowed;
  }

  function hasFunctionPermission(roleId, funcCode) {
    var rid = normalizeRoleId(roleId);
    var code = String(funcCode || '').trim();
    for (var i = 0; i < PageFunctions.length; i++) {
      if (PageFunctions[i].code === code) {
        return !!PageFunctions[i].roles[rid];
      }
    }
    return false;
  }

  function getManifestForRole(roleId) {
    var rid = normalizeRoleId(roleId);
    var allowedPages = PAGES.filter(function (p) {
      return RolePages[rid] && RolePages[rid][p.code] && RolePages[rid][p.code].allowed;
    }).sort(function (a, b) {
      return a.order - b.order;
    }).map(function (p) {
      return Object.assign({}, p, { permissions: Object.assign({}, RolePages[rid][p.code]) });
    });

    var groupedNav = {};
    MENU_GROUPS.forEach(function (g) { groupedNav[g] = []; });
    groupedNav.publicAuth = [];

    allowedPages.forEach(function (p) {
      if (!groupedNav[p.menuGroup]) groupedNav[p.menuGroup] = [];
      groupedNav[p.menuGroup].push(p);
    });

    var allowedFunctions = PageFunctions.filter(function (fn) {
      return !!fn.roles[rid];
    }).map(function (fn) {
      return fn.code;
    });

    return {
      role: getRoleObj(rid),
      userProfile: getUserProfile(rid),
      allowedPages: allowedPages,
      groupedNav: groupedNav,
      allowedFunctions: allowedFunctions,
      stats: {
        allowedCount: allowedPages.length,
        totalCount: PAGES.length,
        deniedCount: PAGES.length - allowedPages.length
      }
    };
  }

  function setRolePageAllowed(roleId, pageCode, allowed) {
    var rid = normalizeRoleId(roleId);
    var page = getPage(pageCode);
    if (!page) return false;
    var ov = readOverrides();
    if (!ov.rolePages[rid]) ov.rolePages[rid] = {};
    var prevObj = (typeof ov.rolePages[rid][page.code] === 'object') ? ov.rolePages[rid][page.code] : {};
    ov.rolePages[rid][page.code] = Object.assign({}, RolePages[rid][page.code], prevObj, {
      allowed: !!allowed,
      view: !!allowed
    });
    writeOverrides(ov);
    syncFromStorage();
    emitManifestChange({ type: 'role-page', roleId: rid, pageCode: page.code, allowed: !!allowed });
    return !!RolePages[rid][page.code].allowed;
  }

  function setRolePageAction(roleId, pageCode, actionKey, value) {
    var rid = normalizeRoleId(roleId);
    var page = getPage(pageCode);
    if (!page) return null;
    var ov = readOverrides();
    if (!ov.rolePages[rid]) ov.rolePages[rid] = {};
    var nextObj = Object.assign({}, RolePages[rid][page.code]);
    nextObj[actionKey] = !!value;
    if (actionKey === 'allowed') nextObj.view = !!value;
    ov.rolePages[rid][page.code] = nextObj;
    writeOverrides(ov);
    syncFromStorage();
    emitManifestChange({ type: 'role-page-action', roleId: rid, pageCode: page.code, action: actionKey, value: !!value });
    return Object.assign({}, RolePages[rid][page.code]);
  }

  function setFunctionPermission(roleId, funcCode, allowed) {
    var rid = normalizeRoleId(roleId);
    var code = String(funcCode || '').trim();
    var ov = readOverrides();
    if (!ov.functions[rid]) ov.functions[rid] = {};
    ov.functions[rid][code] = !!allowed;
    writeOverrides(ov);
    syncFromStorage();
    emitManifestChange({ type: 'page-function', roleId: rid, funcCode: code, allowed: !!allowed });
    return hasFunctionPermission(rid, code);
  }

  function resetOverrides() {
    try {
      localStorage.removeItem(OVERRIDES_KEY);
    } catch (_) {
      // Bỏ qua nếu chặn storage
    }
    syncFromStorage();
    emitManifestChange({ type: 'reset' });
    return getStatsByRole();
  }

  function getStatsByRole() {
    var res = {};
    ROLES.forEach(function (r) {
      var allowed = 0;
      PAGES.forEach(function (p) {
        if (RolePages[r.id] && RolePages[r.id][p.code] && RolePages[r.id][p.code].allowed) allowed++;
      });
      res[r.id] = { allowed: allowed, total: PAGES.length, denied: PAGES.length - allowed };
    });
    return res;
  }

  window.WIKI_MANIFEST = {
    STORAGE_KEY: OVERRIDES_KEY,
    MENU_GROUPS: MENU_GROUPS,
    Pages: PAGES,
    Roles: ROLES,
    RolePages: RolePages,
    UserRoles: USER_ROLES,
    PageFunctions: PageFunctions,
    getPage: getPage,
    getRole: getRoleObj,
    getUserProfile: getUserProfile,
    getManifestForRole: getManifestForRole,
    getRolePagePermissions: getRolePagePermissions,
    isPageAllowed: isPageAllowed,
    hasFunctionPermission: hasFunctionPermission,
    setRolePageAllowed: setRolePageAllowed,
    setRolePageAction: setRolePageAction,
    setFunctionPermission: setFunctionPermission,
    resetOverrides: resetOverrides,
    getStatsByRole: getStatsByRole,
    syncFromStorage: syncFromStorage
  };
})();
