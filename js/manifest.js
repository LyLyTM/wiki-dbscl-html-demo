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

  // BẢNG 1: Pages (168 trang: P01..P165 trừ P04, S01..S04)
  var PAGES = [
    // --- Nhóm Tra cứu ---
    { code: 'P01', title: 'Trang chủ', route: 'index.html', icon: 'home', order: 1, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Cổng giới thiệu kho tri thức sinh học ĐBSCL và tìm kiếm nhanh.' },
    { code: 'P02', title: 'Danh mục loài', route: 'pages/explore.html', icon: 'travel_explore', order: 2, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Khám phá, lọc và sắp xếp loài theo nhóm, sinh cảnh, mùa vụ và IUCN.' },
    { code: 'P03', title: 'Hồ sơ', route: 'pages/species.html', icon: 'eco', order: 3, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Định danh, hình thái, vòng đời, sinh thái, phân bố, tiêu bản, nghiên cứu và dữ liệu Darwin Core.' },
    { code: 'P05', title: 'So sánh loài song song', route: 'pages/compare.html', icon: 'compare_arrows', order: 5, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Đối chiếu trực tiếp đặc điểm hình thái, sinh cảnh và phân bố giữa hai loài.' },
    { code: 'P06', title: 'Cây phân loại học', route: 'pages/taxonomy.html', icon: 'account_tree', order: 6, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Cây phân loại 7 bậc Giới → Loài kèm tên đồng nghĩa và bản đồ tư duy.' },
    { code: 'P07', title: 'Bản đồ ĐBSCL 2026', route: 'pages/map.html', icon: 'map', order: 7, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Bản đồ điểm quan sát WGS84 (tự động làm mờ 5×5 km với loài nhạy cảm).' },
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

    // --- Nhóm mở rộng v2.4: tra cứu chuyên sâu & vận hành (P49–P68) ---
    { code: 'P96', title: 'Khám phá theo nhu cầu', route: 'pages/discover.html', icon: 'explore', order: 100, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Tìm công cụ tra cứu, học tập và thực địa theo vai trò.' },
    { code: 'P97', title: 'Tìm kiếm nâng cao', route: 'pages/advanced-search.html', icon: 'manage_search', order: 101, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Lọc hồ sơ theo bộ, tỉnh, mùa và tình trạng bảo tồn.' },
    { code: 'P98', title: 'Hồ sơ cây trồng', route: 'pages/plant-detail.html', icon: 'potted_plant', order: 102, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Tìm hiểu mùa vụ, phân bố và quan hệ sinh thái.' },
    { code: 'P99', title: 'Biên tập cây trồng', route: 'pages/plant-edit.html', icon: 'edit_note', order: 103, menuGroup: 'Đóng góp', showInNav: true, isSystemBypass: false, description: 'Soạn, xem trước và gửi đề xuất về cây trồng.' },
    { code: 'P100', title: 'Hồ sơ bệnh trên cây', route: 'pages/disease-detail.html', icon: 'psychiatry', order: 104, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Tra cứu dấu hiệu nhận biết và tài liệu liên quan.' },
    { code: 'P101', title: 'Biên tập hồ sơ bệnh', route: 'pages/disease-edit.html', icon: 'edit_note', order: 105, menuGroup: 'Đóng góp', showInNav: true, isSystemBypass: false, description: 'Lưu bản nháp và gửi đề xuất chỉnh sửa.' },
    { code: 'P102', title: 'So sánh bệnh trên cây', route: 'pages/disease-compare.html', icon: 'compare_arrows', order: 106, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Đối chiếu hai hồ sơ theo từng đặc điểm.' },
    { code: 'P103', title: 'Đọc Tạp chí Mekong', route: 'pages/article-detail.html', icon: 'article', order: 107, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Đọc bài viết và xem nguồn tham khảo.' },
    { code: 'P104', title: 'Chuyến khảo sát', route: 'pages/field-trips.html', icon: 'hiking', order: 108, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Chọn hành trình khám phá các sinh cảnh miền Tây.' },
    { code: 'P105', title: 'Kế hoạch khảo sát', route: 'pages/trip-planner.html', icon: 'event_note', order: 109, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Chuẩn bị lịch trình cho chuyến thực địa.' },
    { code: 'P106', title: 'Danh sách chuẩn bị', route: 'pages/field-checklist.html', icon: 'checklist', order: 110, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Đánh dấu các việc cần làm trước khi khởi hành.' },
    { code: 'P107', title: 'Lộ trình học', route: 'pages/learning-paths.html', icon: 'school', order: 111, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Chọn chủ đề và tiếp tục bài học.' },
    { code: 'P108', title: 'Thẻ ghi nhớ', route: 'pages/flashcards.html', icon: 'style', order: 112, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Tự kiểm tra kiến thức bằng thẻ hai mặt.' },
    { code: 'P109', title: 'Ôn tập', route: 'pages/practice-review.html', icon: 'history_edu', order: 113, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Xem lại kết quả và luyện những thẻ còn khó.' },
    { code: 'P110', title: 'Chi tiết bộ sưu tập', route: 'pages/collection-detail.html', icon: 'bookmarks', order: 114, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Sắp xếp và xuất các loài đã lưu trên thiết bị.' },
    { code: 'P111', title: 'Tìm kiếm đã lưu', route: 'pages/saved-searches.html', icon: 'saved_search', order: 115, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Mở lại các bộ lọc yêu thích.' },
    { code: 'P112', title: 'Chi tiết sự kiện', route: 'pages/event-detail.html', icon: 'calendar_month', order: 116, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Xem lịch trình và đăng ký tham dự thử.' },
    { code: 'P113', title: 'Hồ sơ chuyên gia', route: 'pages/expert-profile.html', icon: 'person', order: 117, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Tìm chuyên môn và công trình liên quan.' },
    { code: 'P114', title: 'Nhập dữ liệu', route: 'pages/import-data.html', icon: 'upload_file', order: 118, menuGroup: 'AI & Dữ liệu', showInNav: true, isSystemBypass: false, description: 'Ghép cột và kiểm tra dữ liệu mẫu trước khi nhập.' },
    { code: 'P115', title: 'Lịch sử nhập liệu', route: 'pages/import-history.html', icon: 'history', order: 119, menuGroup: 'AI & Dữ liệu', showInNav: true, isSystemBypass: false, description: 'Theo dõi từng đợt nhập và đối chiếu dòng lỗi.' },
    { code: 'P116', title: 'Chi tiết bộ dữ liệu', route: 'pages/dataset-detail.html', icon: 'dataset', order: 120, menuGroup: 'AI & Dữ liệu', showInNav: true, isSystemBypass: false, description: 'Xem phiên bản, giấy phép và nguồn dữ liệu.' },
    { code: 'P117', title: 'Nhật ký API', route: 'pages/api-logs.html', icon: 'monitoring', order: 121, menuGroup: 'Viện & Quản trị', showInNav: true, isSystemBypass: false, description: 'Lọc các lượt gọi API mô phỏng.' },
    { code: 'P118', title: 'Lịch báo cáo', route: 'pages/scheduled-reports.html', icon: 'event_repeat', order: 122, menuGroup: 'Viện & Quản trị', showInNav: true, isSystemBypass: false, description: 'Quản lý lịch và xem trước báo cáo định kỳ.' },
    { code: 'P119', title: 'Chi tiết báo cáo', route: 'pages/report-detail.html', icon: 'summarize', order: 123, menuGroup: 'Viện & Quản trị', showInNav: true, isSystemBypass: false, description: 'Đọc thống kê và in báo cáo.' },
    // --- Đợt mở rộng v2.5: 16 trang P120–P135 ---
    { code: 'P120', title: 'Loài xâm lấn cần theo dõi', route: 'pages/invasive.html', icon: 'warning', order: 124, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Lục bình, ốc bươu vàng, cây lấn kênh rạch với mức độ ghi nhận.' },
    { code: 'P121', title: 'Côn trùng thụ phấn & vườn thân thiện', route: 'pages/pollinators.html', icon: 'hive', order: 125, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Ong mật nội, bướm vàng và cách giữ thụ phấn quanh vườn.' },
    { code: 'P122', title: 'Khu bảo tồn & vườn quốc gia', route: 'pages/protected-areas.html', icon: 'park', order: 126, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Tràm Chim, U Minh Thượng, Đất Mũi, Lung Ngọc Hoàng, Phú Quốc.' },
    { code: 'P123', title: 'Mã vạch DNA nhận diện loài', route: 'pages/dna-barcode.html', icon: 'science', order: 127, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Đối chiếu COI theo mã mẫu và cách đọc độ khớp trình tự.' },
    { code: 'P124', title: 'Thư viện âm thanh đồng ruộng', route: 'pages/sound-library.html', icon: 'graphic_eq', order: 128, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Nhận diện loài bằng tiếng: nhái bầu, dế mèn, ve sầu, chim nước.' },
    { code: 'P125', title: 'Chỉ mục tên đồng nghĩa', route: 'pages/synonyms.html', icon: 'text_snippet', order: 129, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Tra tên khoa học cũ và tên thường gọi về hồ sơ chính.' },
    { code: 'P126', title: 'Phiên bản mô hình & ánh xạ nhãn', route: 'pages/model-versions.html', icon: 'model_training', order: 130, menuGroup: 'AI & Dữ liệu', showInNav: true, isSystemBypass: false, description: 'YOLO theo phiên bản và bảng nhãn máy sang loài cho trạm Jetson (FR-44).' },
    { code: 'P127', title: 'Xác minh mẫu vật bằng mã', route: 'pages/specimen-qr.html', icon: 'qr_code_2', order: 131, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Mở hồ sơ tiêu bản theo mã nhãn: người thu, ngày thu, nơi lưu.' },
    { code: 'P128', title: 'Tri thức bản địa & tên gọi cộng đồng', route: 'pages/folk-knowledge.html', icon: 'auto_stories', order: 132, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Tên Kinh/Khmer và kinh nghiệm mùa nước ghi nhận có nguồn.' },
    { code: 'P129', title: 'Chào thành viên mới — 3 bước đầu', route: 'pages/onboarding.html', icon: 'waving_hand', order: 133, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Tài khoản, xác minh, quan sát đầu với tiến độ lưu trên trình duyệt.' },
    { code: 'P130', title: 'Cảnh báo dịch hại theo mùa vụ', route: 'pages/alerts.html', icon: 'campaign', order: 134, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Vùng nóng vượt ngưỡng phòng trừ và theo dõi theo đơn vị.' },
    { code: 'P131', title: 'Duyệt nhiều cấp & hạn xử lý', route: 'pages/multi-approve.html', icon: 'account_tree', order: 135, menuGroup: 'Kiểm duyệt', showInNav: true, isSystemBypass: false, description: 'Luồng bốn cấp kèm SLA cho hồ sơ nhạy cảm và gói dataset (P-37).' },
    { code: 'P132', title: 'Chất lượng dữ liệu trong kho', route: 'pages/data-quality.html', icon: 'fact_check', order: 136, menuGroup: 'Viện & Quản trị', showInNav: true, isSystemBypass: false, description: 'Kiểm kê thiếu ảnh, trùng DOI, lệch backbone với lối xử lý trực tiếp.' },
    { code: 'P133', title: 'Sao lưu & khôi phục', route: 'pages/backup.html', icon: 'database', order: 137, menuGroup: 'Viện & Quản trị', showInNav: true, isSystemBypass: false, description: 'Sao lưu hằng ngày, kiểm chứng mở thử và quy trình khôi phục (FR-52).' },
    { code: 'P134', title: 'Chính sách quyền riêng tư', route: 'pages/privacy.html', icon: 'privacy_tip', order: 138, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Dữ liệu thu thập, mục đích, thời hạn lưu và quyền người dùng.' },
    { code: 'P135', title: 'Điều khoản sử dụng', route: 'pages/terms.html', icon: 'gavel', order: 139, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Quy tắc truy cập, đóng góp, tọa độ nhạy cảm và tải dữ liệu.' },
    { code: 'P81', title: 'Bệnh lý & biện pháp phòng trừ', route: 'pages/diseases.html', icon: 'coronavirus', order: 84, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Bệnh lúa và cây ăn trái: tác nhân, bộ phận bị hại, vector truyền bệnh, phòng trừ IPM (FR-20–FR-23).' },
    { code: 'P82', title: 'Cây trồng & thực vật', route: 'pages/plants.html', icon: 'grass', order: 85, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Cây trồng và cây bản địa ĐBSCL; chuỗi cây → sâu hại → thiên địch (FR-16–FR-19).' },
    { code: 'P83', title: 'Mạng liên kết sinh thái', route: 'pages/ecology-web.html', icon: 'hub', order: 86, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Sơ đồ và bảng tương tác cây — sâu hại — thiên địch — thụ phấn, tra hai chiều (FR-13, FR-14).' },
    { code: 'P84', title: 'Thư viện ảnh mẫu vật', route: 'pages/media-library.html', icon: 'photo_library', order: 87, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Ảnh đã duyệt theo loài và nhóm sinh vật; tách bạch ảnh huấn luyện nhận diện (FR-29–FR-31).' },
    { code: 'P85', title: 'Phòng thống kê sinh học', route: 'pages/stats-lab.html', icon: 'analytics', order: 88, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Thống kê mô tả, quan hệ, tương quan Pearson và đám mây điểm (S-01–S-04).' },
    { code: 'P86', title: 'Thuật ngữ sinh học', route: 'pages/glossary.html', icon: 'menu_book', order: 89, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Thuật ngữ quy trình và sinh thái: BR-02, BR-06, IPM, Darwin Core, EAV, vector.' },
    { code: 'P87', title: 'Hướng dẫn sử dụng', route: 'pages/guide.html', icon: 'help_center', order: 90, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Tra cứu, chụp ảnh, gửi quan sát, duyệt 4 mắt và tải dữ liệu trong sáu mục ngắn.' },
    { code: 'P88', title: 'Hàng đợi góp ý & báo lỗi', route: 'pages/feedback-queue.html', icon: 'forum', order: 91, menuGroup: 'Kiểm duyệt', showInNav: true, isSystemBypass: false, description: 'Xử lý góp ý, báo lỗi dữ liệu và đề xuất sửa (FR-109).' },
    { code: 'P89', title: 'Kiểm tra ảnh dataset', route: 'pages/image-review.html', icon: 'fact_check', order: 92, menuGroup: 'Kiểm duyệt', showInNav: true, isSystemBypass: false, description: 'Checklist 5 mục trước khi ảnh vào thư viện công khai (FR-61, FR-112).' },
    { code: 'P90', title: 'Quản trị người dùng', route: 'pages/admin-users.html', icon: 'manage_accounts', order: 93, menuGroup: 'Viện & Quản trị', showInNav: true, isSystemBypass: false, description: 'Danh sách tài khoản, vai trò và trạng thái; thu hồi quyền có hiệu lực ngay (FR-39).' },
    { code: 'P91', title: 'Lịch sử phiên bản', route: 'pages/version-history.html', icon: 'history', order: 94, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Diff từng trường qua các phiên bản hồ sơ và khôi phục thành nháp mới (FR-133).' },
    { code: 'P92', title: 'Đồng bộ GBIF · COL · WFO', route: 'pages/backbone.html', icon: 'sync', order: 95, menuGroup: 'Viện & Quản trị', showInNav: true, isSystemBypass: false, description: 'Lịch đối chiếu tên khoa học với backbone quốc tế; cảnh báo lệch chuẩn, không tự ghi đè (FR-129, FR-130).' },
    { code: 'P93', title: 'Thêm & sửa nút phân loại', route: 'pages/taxon-edit.html', icon: 'account_tree', order: 96, menuGroup: 'Đóng góp', showInNav: true, isSystemBypass: false, description: 'Thêm, sửa và di chuyển nút phân loại với kiểm tra trùng tên cùng cha (FR-02, FR-03, FR-06).' },
    { code: 'P94', title: 'Nhật ký cập nhật', route: 'pages/changelog.html', icon: 'new_releases', order: 97, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Lịch sử phiên bản giao diện và thay đổi theo từng đợt phát hành.' },
    { code: 'P95', title: 'Tuyên bố trợ năng', route: 'pages/accessibility.html', icon: 'accessibility_new', order: 98, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Phím tắt, cỡ chữ, giảm chuyển động và cách báo lỗi trợ năng.' },

    // --- Trang trạng thái hệ thống ---
    { code: 'S01', title: '403 · Không có quyền tải trang', route: 'pages/403.html', icon: 'gpp_bad', order: 49, menuGroup: 'publicAuth', showInNav: false, isSystemBypass: true, description: 'Từ chối tải trang theo mô hình Zero-Load Navigation khi Allowed = false.' },
    { code: 'S02', title: '404 · Không tìm thấy trang', route: 'pages/404.html', icon: 'search_off', order: 50, menuGroup: 'publicAuth', showInNav: false, isSystemBypass: true, description: 'Đường dẫn hoặc mã tiêu bản không tồn tại trong kho dữ liệu.' },
    { code: 'S03', title: 'Ngoại tuyến thực địa (PWA)', route: 'pages/offline.html', icon: 'cloud_off', order: 51, menuGroup: 'publicAuth', showInNav: false, isSystemBypass: true, description: 'Chế độ ghi nhận thực địa khi mất kết nối mạng tại vùng sâu ĐBSCL.' },
    { code: 'S04', title: '500 · Lỗi hệ thống', route: 'pages/500.html', icon: 'error', order: 99, menuGroup: 'publicAuth', showInNav: false, isSystemBypass: true, description: 'Máy chủ gặp sự cố tạm thời; hướng dẫn thử lại và quay về trang chủ an toàn.' },

    // --- ĐỢT MỞ RỘNG: 32 TRANG MỚI P49..P80 ---
    // Nhóm Khoa học & Dữ liệu sinh học (P49..P58)
    { code: 'P49', title: 'Cây phát sinh loài (Genealogy)', route: 'pages/genealogy.html', icon: 'account_tree', order: 52, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Cây phát sinh SVG tương tác theo độ sâu bậc phân loại và xuất chuẩn Newick.' },
    { code: 'P50', title: 'Đồ thị tri thức sinh học', route: 'pages/knowledge-graph.html', icon: 'hub', order: 53, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Mạng quan hệ đa chiều GloBI (PREYS_ON, PARASITIZES, POLLINATES, HOST_OF) kèm độ tin cậy.' },
    { code: 'P51', title: 'Sinh thái & Tương tác loài', route: 'pages/species-ecology.html', icon: 'eco', order: 54, menuGroup: 'Tra cứu', showInNav: false, isSystemBypass: false, description: 'Hồ sơ sinh thái 4 trục: nhóm chức năng, độ mặn/pH và mạng ký chủ – thiên địch.' },
    { code: 'P52', title: 'Vòng đời & Giai đoạn sống', route: 'pages/species-lifestage.html', icon: 'cycle', order: 55, menuGroup: 'Tra cứu', showInNav: false, isSystemBypass: false, description: 'Phân rã đặc trưng hình thái theo Trứng, Ấu trùng, Nhộng, Trưởng thành và giới tính.' },
    { code: 'P53', title: 'Đối chiếu Taxonomic Backbone', route: 'pages/taxonomic-backbone.html', icon: 'verified', order: 56, menuGroup: 'Kiểm duyệt', showInNav: true, isSystemBypass: false, description: 'Đối chiếu danh pháp GBIF, COL, WFO (C17), quản lý tên đồng nghĩa và chuyển Chi.' },
    { code: 'P54', title: 'Nhật ký quan sát thực địa (SD-2)', route: 'pages/observations.html', icon: 'travel_explore', order: 57, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Tra cứu điểm xuất hiện chuẩn Occurrence SD-2 theo tỉnh, mùa nước và lập nháp thực địa.' },
    { code: 'P55', title: 'Chi tiết quan sát & Lưới 5×5 km', route: 'pages/observation-detail.html', icon: 'location_on', order: 58, menuGroup: 'Tra cứu', showInNav: false, isSystemBypass: false, description: 'Thông tin chi tiết bản ghi quan sát WGS84, tự động làm mờ 5×5 km cho loài Sách Đỏ.' },
    { code: 'P56', title: 'Thư viện Media sinh học (SD-4)', route: 'pages/media-gallery.html', icon: 'perm_media', order: 59, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Kho ảnh giải phẫu, tín hiệu âm thanh và mô hình 3D theo góc chụp chuẩn SD-4.' },
    { code: 'P57', title: 'Trình tạo Dataset Darwin Core', route: 'pages/dataset-builder.html', icon: 'build', order: 60, menuGroup: 'AI & Dữ liệu', showInNav: true, isSystemBypass: false, description: 'Lọc bản ghi ĐãDuyệt, xem trước Manifest JSON và xuất DwC-A, GeoJSON, CSV, ARFF.' },
    { code: 'P58', title: 'Chi tiết Tiêu bản Herbarium', route: 'pages/herbarium-detail.html', icon: 'biotech', order: 61, menuGroup: 'Tra cứu', showInNav: false, isSystemBypass: false, description: 'Hồ sơ tiêu bản ép khô chi tiết, nơi lưu giữ minh bạch và in nhãn mẫu vật.' },

    // Nhóm Cộng đồng, Học tập & Thành tựu (P59..P69)
    { code: 'P59', title: 'Thành tựu & Bảng xếp hạng', route: 'pages/achievements.html', icon: 'emoji_events', order: 62, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: '5 cấp bậc đóng góp tri thức, 3 huy hiệu lõi và bảng xếp hạng cộng tác viên công khai.' },
    { code: 'P60', title: 'Cấp chứng nhận đóng góp', route: 'pages/certificates.html', icon: 'workspace_premium', order: 63, menuGroup: 'Đóng góp', showInNav: true, isSystemBypass: false, description: 'Cấp mã chứng nhận KB-XXXXX (hiển thị 1 lần), khung in A4 và QR SVG xác thực.' },
    { code: 'P61', title: 'Xác minh mã chứng nhận', route: 'pages/certificate-verify.html', icon: 'qr_code_scanner', order: 64, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Kiểm chứng mã chứng nhận hợp lệ theo quy chuẩn bảo mật POST không lộ qua URL.' },
    { code: 'P62', title: 'Trang tri ân cộng đồng', route: 'pages/gratitude.html', icon: 'volunteer_activism', order: 65, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Ghi nhận cột mốc đóng góp ĐãDuyệt và danh sách cộng tác viên công khai.' },
    { code: 'P63', title: 'Bộ sưu tập & Tìm kiếm đã lưu', route: 'pages/collections.html', icon: 'collections_bookmark', order: 66, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Lưu trữ bộ lọc tìm kiếm cục bộ (tối đa 20 mục), xuất JSON và chia sẻ qua #fragment.' },
    { code: 'P64', title: 'Danh sách theo dõi (Watchlist)', route: 'pages/watchlist.html', icon: 'bookmark_added', order: 67, menuGroup: 'Cộng đồng', showInNav: false, isSystemBypass: false, description: 'Theo dõi tối đa 50 loài quan tâm trên thiết bị cục bộ, xuất JSON và chia sẻ liên kết.' },
    { code: 'P65', title: 'Sổ tay thực địa Offline', route: 'pages/field-notebook.html', icon: 'menu_book', order: 68, menuGroup: 'Đóng góp', showInNav: true, isSystemBypass: false, description: 'Ghi chép thực địa ngoại tuyến với bộ nhớ cục bộ, đánh dấu bookmark và hạn mức 50/ngày.' },
    { code: 'P66', title: 'Mini-game nhận diện loài', route: 'pages/game.html', icon: 'stadia_controller', order: 69, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Trò chơi trắc nghiệm nhận diện loài đã duyệt, tính chuỗi streak và giải thích khoa học.' },
    { code: 'P67', title: 'Ngân hàng 1000 câu hỏi Quiz', route: 'pages/quiz-1000.html', icon: 'quiz', order: 70, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Luyện tập trắc nghiệm theo 10 nhóm chuyên đề sinh học – hệ thống – API Jetson.' },
    { code: 'P68', title: 'Tòa soạn Tạp chí Mekong', route: 'pages/editorial.html', icon: 'article', order: 71, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Chuyên trang bài nghiên cứu khoa học ĐãDuyệt kèm trích dẫn ScholarlyArticle & DOI.' },
    { code: 'P69', title: 'Danh bạ chuyên gia & 13 tỉnh', route: 'pages/directory.html', icon: 'contacts', order: 72, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Mạng lưới chuyên gia thẩm định, trạm thực địa 13 tỉnh ĐBSCL và tra cứu theo quyền.' },

    // Nhóm Nền tảng AI, Edge Jetson, Bảo mật & Quản trị (P70..P80)
    { code: 'P70', title: 'Chatbot hỏi đáp RAG có nguồn', route: 'pages/chatbot-rag.html', icon: 'smart_toy', order: 73, menuGroup: 'AI & Dữ liệu', showInNav: true, isSystemBypass: false, description: 'Trợ lý RAG tiếng Việt giới hạn 1000 ký tự, kèm trích dẫn nội bộ và fallback an toàn.' },
    { code: 'P71', title: 'Bảng điều khiển Jetson Edge E1–E10', route: 'pages/jetson-edge.html', icon: 'memory', order: 74, menuGroup: 'AI & Dữ liệu', showInNav: true, isSystemBypass: false, description: 'Giám sát thiết bị biên Jetson Orin Nano, đặc tả E1–E10, 15 mã lỗi và biểu đồ FPS/Latency.' },
    { code: 'P72', title: 'Quản lý khóa Jetson API Key', route: 'pages/jetson-api-keys.html', icon: 'vpn_key', order: 75, menuGroup: 'Viện & Quản trị', showInNav: true, isSystemBypass: false, description: 'Cấp phát, xoay vòng và thu hồi khóa kb_live_... (SHA-256 + salt, 60 req/phút).' },
    { code: 'P73', title: 'Thư viện văn bản & Quy chuẩn DOI', route: 'pages/documents.html', icon: 'library_books', order: 76, menuGroup: 'AI & Dữ liệu', showInNav: true, isSystemBypass: false, description: 'Kho văn bản quy phạm, bài báo DOI chuẩn trích dẫn APA/BibTeX tuân thủ BR-28.' },
    { code: 'P74', title: 'Ủy quyền One-Login SSO (OIDC)', route: 'pages/sso-authorize.html', icon: 'passkey', order: 77, menuGroup: 'publicAuth', showInNav: true, isSystemBypass: true, description: 'Màn hình cấp quyền OAuth 2.1 + OIDC + PKCE S256 liên thông giữa Bản A và Bản B.' },
    { code: 'P75', title: 'Quản lý phiên & Bảo mật 2FA', route: 'pages/sessions-security.html', icon: 'security', order: 78, menuGroup: 'Đóng góp', showInNav: true, isSystemBypass: false, description: 'Theo dõi UserSession theo thiết bị, thu hồi phiên từ xa và thiết lập Passkey/OTP.' },
    { code: 'P76', title: 'Trung tâm điều tiết & Khiếu nại', route: 'pages/admin-moderation.html', icon: 'policy', order: 79, menuGroup: 'Viện & Quản trị', showInNav: true, isSystemBypass: false, description: 'Quản lý lệnh chặn IP/Device/Key vượt rate-limit, gỡ ban và ghi nhận AuditLog.' },
    { code: 'P77', title: 'Cài đặt tài khoản & Riêng tư', route: 'pages/account-settings.html', icon: 'manage_accounts', order: 80, menuGroup: 'Đóng góp', showInNav: true, isSystemBypass: false, description: 'Cấu hình hồ sơ cá nhân, bật/tắt công khai thành tựu và chính sách mật khẩu Argon2id.' },
    { code: 'P78', title: 'Themes & Accessibility Studio', route: 'pages/themes-studio.html', icon: 'palette', order: 81, menuGroup: 'Viện & Quản trị', showInNav: true, isSystemBypass: false, description: 'Tinh chỉnh trực tiếp Light/Dark Mode, tương phản cao, cỡ chữ 100–125% và ngôn ngữ.' },
    { code: 'P79', title: 'Trạng thái hạ tầng & SLA (.100)', route: 'pages/system-status.html', icon: 'dns', order: 82, menuGroup: 'Viện & Quản trị', showInNav: true, isSystemBypass: false, description: 'Sức khỏe PostgreSQL 16 (48 bảng), SeaweedFS S3, RAG Sidecar và mốc độ trễ Baseline.' },
    { code: 'P80', title: 'Giới thiệu & sơ đồ trang', route: 'pages/about-sitemap.html', icon: 'lan', order: 83, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Tổng quan kiến trúc hệ sinh thái Biosphere Wiki ĐBSCL và bản đồ đầy đủ 168 trang.' },

    // --- ĐỢT 3: 29 TRANG MỚI CHUYÊN SÂU (P136..P164, kết hợp P122 protected-areas.html) ---
    // Khoa học & Sinh thái (P81..P90 theo spec Đợt 3)
    { code: 'P136', title: 'Cố vấn Phòng trừ Tổng hợp IPM', route: 'pages/ipm-advisor.html', icon: 'agriculture', order: 140, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Khuyến cáo IPM theo 10 cây ký chủ, ngưỡng gây hại và ưu tiên thiên địch.' },
    { code: 'P137', title: 'Lịch mùa vụ 3 vụ lúa ĐBSCL', route: 'pages/rice-calendar.html', icon: 'calendar_today', order: 141, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Chu kỳ Đông Xuân, Hè Thu, Thu Đông – Lúa mùa nổi và đỉnh bùng phát sâu bệnh.' },
    { code: 'P138', title: 'Danh lục Thiên địch ruộng lúa', route: 'pages/natural-enemies.html', icon: 'pest_control', order: 142, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: '12 loài thiên địch chủ lực ĐBSCL, hiệu suất bắt mồi và cách bảo tồn bờ hoa.' },
    { code: 'P139', title: 'Xâm nhập mặn, pH & Biến đổi khí hậu', route: 'pages/salinity-climate.html', icon: 'water_drop', order: 143, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Bản đồ nhiệt SVG 13 tỉnh × 12 tháng độ mặn (‰) và chỉ thị pH đất phèn.' },
    { code: 'P140', title: 'Khóa lưỡng phân Tương tác', route: 'pages/dichotomous-key.html', icon: 'alt_route', order: 144, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Định danh loài từng bước theo đặc trưng hình thái EAV (6 chân vs 8 chân).' },
    { code: 'P141', title: 'Atlas loài ĐBSCL 2026', route: 'pages/province-atlas.html', icon: 'map', order: 145, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Đối chiếu địa giới 2026 với 13 tỉnh cũ, gồm 5 đơn vị vùng lõi và Tây Ninh liên kết.' },
    { code: 'P142', title: 'Radar Cảnh báo Dịch hại & Gió mùa', route: 'pages/pest-outbreak-radar.html', icon: 'radar', order: 146, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Radar SVG mô phỏng nguy cơ bùng phát và lây lan theo hướng gió mùa.' },
    { code: 'P143', title: 'Kính hiển vi & Thước đo Tiêu bản', route: 'pages/specimen-scanner.html', icon: 'biotech', order: 147, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Đo kích thước mm hình thái giải phẫu SVG kèm chú thích đặc trưng.' },
    { code: 'P144', title: 'Chỉ số Đa dạng Sinh học (Shannon/Simpson)', route: 'pages/biodiversity-metrics.html', icon: 'functions', order: 148, menuGroup: 'Tra cứu', showInNav: true, isSystemBypass: false, description: 'Máy tính sống chỉ số Shannon H\', Simpson D, Pielou J\' và đường cong Rarefaction.' },

    // Cộng đồng, Thực địa & Học tập (P91..P100 theo spec Đợt 3)
    { code: 'P145', title: 'Nhiệm vụ Khoa học Công dân', route: 'pages/citizen-missions.html', icon: 'flag', order: 149, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Chiến dịch thu thập mẫu theo tuần, tiến độ mục tiêu và thưởng điểm sổ cái.' },
    { code: 'P146', title: 'Đoàn Khảo sát Thực địa ĐBSCL', route: 'pages/field-expeditions.html', icon: 'explore', order: 150, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Đăng ký tuyến khảo sát Tràm Chim, Long Xuyên, Đất Mũi lưu vào WIKI_STORE.' },
    { code: 'P147', title: 'Diễn đàn Định danh Đồng thuận', route: 'pages/peer-discussion.html', icon: 'forum', order: 151, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Thảo luận định danh loài, bỏ phiếu đồng thuận và đính kèm trích dẫn DOI.' },
    { code: 'P148', title: 'Quỹ Tài trợ & Học bổng Sinh quyển', route: 'pages/research-grants.html', icon: 'payments', order: 152, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Thông tin học bổng thực địa trẻ và tài trợ nút cảm biến Jetson.' },
    { code: 'P149', title: 'Góc Nhà nông ĐBSCL', route: 'pages/farmer-portal.html', icon: 'spa', order: 153, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Giao diện chữ lớn dễ đọc, chẩn đoán nhanh sâu bệnh lúa/cây ăn trái an toàn.' },
    { code: 'P150', title: 'Giáo án Sinh học STEM ĐBSCL', route: 'pages/school-curriculum.html', icon: 'school', order: 154, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Bài giảng STEM THCS/THPT kết hợp đồ thị tri thức và máy tính Shannon.' },
    { code: 'P151', title: 'Bảng xếp hạng Mùa giải Đóng góp', route: 'pages/leaderboard-seasons.html', icon: 'leaderboard', order: 155, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Xếp hạng theo mùa tôn trọng quyền riêng tư AchievementsPublic từ WIKI_STORE.' },
    { code: 'P152', title: 'Sàn Trao đổi Tiêu bản Viện/Trường', route: 'pages/specimen-exchange.html', icon: 'swap_horiz', order: 156, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Quản lý luân chuyển, cho mượn tiêu bản Herbarium giữa các đơn vị nghiên cứu.' },
    { code: 'P153', title: 'Mạng lưới Cố vấn Chuyên gia', route: 'pages/mentor-network.html', icon: 'diversity_3', order: 157, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Kết nối giảng viên, chuyên gia phân loại học hướng dẫn sinh viên & CTV.' },
    { code: 'P154', title: 'Báo cáo Tác động Thường niên', route: 'pages/impact-report.html', icon: 'summarize', order: 158, menuGroup: 'Cộng đồng', showInNav: true, isSystemBypass: false, description: 'Báo cáo tổng kết tác động sinh thái & giảm thuốc BVTV sẵn sàng in A4.' },

    // Nền tảng, Kiến trúc 48 bảng, AI & Bảo vệ IN4211 (P101..P110 theo spec Đợt 3)
    { code: 'P155', title: 'Khám phá 48 Bảng PostgreSQL 16', route: 'pages/schema-explorer.html', icon: 'schema', order: 159, menuGroup: 'AI & Dữ liệu', showInNav: true, isSystemBypass: false, description: 'Trình khám phá 48 bảng A–I + UserRole và sơ đồ ERD SVG tương tác.' },
    { code: 'P156', title: 'Phòng Thử nghiệm Luật BR-01..BR-30', route: 'pages/br-compliance-lab.html', icon: 'rule', order: 160, menuGroup: 'AI & Dữ liệu', showInNav: true, isSystemBypass: false, description: 'Kiểm thử mô phỏng trực tiếp 30 luật nghiệp vụ BR-01..BR-30.' },
    { code: 'P157', title: 'Benchmark YOLOv12-Insect20 (EXP-002/003)', route: 'pages/ai-benchmark.html', icon: 'speed', order: 161, menuGroup: 'AI & Dữ liệu', showInNav: true, isSystemBypass: false, description: 'Đối chiếu Server 97.83% vs Jetson Orin Nano 96.34% (192 FPS) & Confusion Matrix.' },
    { code: 'P158', title: 'Kiểm thử An toàn & Đánh giá RAG', route: 'pages/rag-eval-security.html', icon: 'verified_user', order: 162, menuGroup: 'AI & Dữ liệu', showInNav: true, isSystemBypass: false, description: 'Bộ test chống Prompt Injection, ảo giác và trích dẫn nguồn BR-28.' },
    { code: 'P159', title: 'Đường ống ETL Dữ liệu Mở', route: 'pages/etl-pipeline.html', icon: 'route', order: 163, menuGroup: 'AI & Dữ liệu', showInNav: true, isSystemBypass: false, description: 'Luồng GBIF → Backbone C17 → PostgreSQL → Parquet → HuggingFace.' },
    { code: 'P160', title: 'Sandbox Thử nghiệm API E1–E10', route: 'pages/api-sandbox.html', icon: 'terminal', order: 164, menuGroup: 'AI & Dữ liệu', showInNav: true, isSystemBypass: false, description: 'Gửi thử yêu cầu E1–E10 nhận JSON thật kèm mã cURL, Python và C# .NET 10.' },
    { code: 'P161', title: 'Kiểm kê Chất lượng & Darwin Core', route: 'pages/data-quality-audit.html', icon: 'checklist_rtl', order: 165, menuGroup: 'Viện & Quản trị', showInNav: true, isSystemBypass: false, description: 'Thống kê độ phủ trường dữ liệu, tọa độ WGS84, DNA barcode và DOI.' },
    { code: 'P162', title: 'Kho Media SeaweedFS & Sao lưu 10 năm', route: 'pages/storage-cdn.html', icon: 'cloud_done', order: 166, menuGroup: 'Viện & Quản trị', showInNav: true, isSystemBypass: false, description: 'Giám sát bucket SeaweedFS private 403 trên server .100 và chính sách backup.' },
    { code: 'P163', title: 'Webhook & Tích hợp GBIF / Zalo / Telegram', route: 'pages/webhooks-integrations.html', icon: 'webhook', order: 167, menuGroup: 'Viện & Quản trị', showInNav: true, isSystemBypass: false, description: 'Cấu hình webhook cảnh báo dịch hại và đồng bộ dữ liệu mở.' },
    { code: 'P164', title: 'Trình diễn Khóa luận & Bảo vệ IN4211', route: 'pages/thesis-showcase.html', icon: 'co_present', order: 168, menuGroup: 'AI & Dữ liệu', showInNav: true, isSystemBypass: false, description: 'Tổng hợp kiến trúc 4 tầng, bộ câu hỏi bảo vệ và kịch bản demo 1-click.' },
    { code: 'P165', title: 'Tải dataset theo loài', route: 'pages/dataset-download.html', icon: 'download', order: 169, menuGroup: 'AI & Dữ liệu', showInNav: true, isSystemBypass: false, description: 'Chọn nhiều loài và tải gói ZIP hồ sơ công khai, quan sát và ảnh mẫu đã duyệt.' }
  ];


  // Phân nhóm điều hướng 2 siêu nhóm: Người dùng (16 nhóm) / Hệ thống (11 nhóm), docs/PHAN-NHOM-TRANG.md
  var GROUP_TREE = [
    {
      "superGroup": "Người dùng",
      "groups": [
        "Xác thực đăng nhập",
        "Đăng ký & xác minh danh tính",
        "Hồ sơ & cài đặt cá nhân",
        "Khám phá & tìm kiếm",
        "Hồ sơ loài & phân loại",
        "Bản đồ & địa lý",
        "Sinh cảnh, mùa vụ & sách đỏ",
        "Thư viện & tài liệu tra cứu",
        "Chat & hỏi đáp AI",
        "Nhận diện & AI thị giác",
        "Dataset & tải dữ liệu",
        "Đóng góp quan sát & thực địa",
        "Cộng đồng & học tập",
        "Sự kiện & thành tựu",
        "Thông báo & bộ sưu tập",
        "Hỗ trợ, pháp lý & liên hệ"
      ]
    },
    {
      "superGroup": "Hệ thống",
      "groups": [
        "Dashboard & Portal điều hành",
        "Viện nghiên cứu & đối tác",
        "Thống kê & giám sát user và hệ thống",
        "Siêu dữ liệu, KPI & báo cáo",
        "Audit & nhật ký",
        "Kiểm duyệt nội dung",
        "Chất lượng dữ liệu",
        "API & tích hợp",
        "Model & AI vận hành",
        "Khai phá & kỹ thuật dữ liệu",
        "Phân quyền RBAC/ABAC & cấu hình"
      ]
    }
  ];
  var PAGE_GROUP_OVERRIDES = {
    "P01": "Khám phá & tìm kiếm",
    "P02": "Khám phá & tìm kiếm",
    "P03": "Hồ sơ loài & phân loại",
    "P05": "Hồ sơ loài & phân loại",
    "P06": "Hồ sơ loài & phân loại",
    "P07": "Bản đồ & địa lý",
    "P08": "Sinh cảnh, mùa vụ & sách đỏ",
    "P09": "Sinh cảnh, mùa vụ & sách đỏ",
    "P10": "Sinh cảnh, mùa vụ & sách đỏ",
    "P11": "Thư viện & tài liệu tra cứu",
    "P12": "Thư viện & tài liệu tra cứu",
    "P13": "Khám phá & tìm kiếm",
    "P14": "Chat & hỏi đáp AI",
    "P15": "Nhận diện & AI thị giác",
    "P16": "Dataset & tải dữ liệu",
    "P17": "Khai phá & kỹ thuật dữ liệu",
    "P18": "Dataset & tải dữ liệu",
    "P34": "Đóng góp quan sát & thực địa",
    "P35": "Đóng góp quan sát & thực địa",
    "P37": "Hồ sơ & cài đặt cá nhân",
    "P38": "Thông báo & bộ sưu tập",
    "P39": "Kiểm duyệt nội dung",
    "P40": "Kiểm duyệt nội dung",
    "P28": "Cộng đồng & học tập",
    "P29": "Sự kiện & thành tựu",
    "P30": "Cộng đồng & học tập",
    "P31": "Đóng góp quan sát & thực địa",
    "P32": "Cộng đồng & học tập",
    "P33": "Viện nghiên cứu & đối tác",
    "P41": "Dashboard & Portal điều hành",
    "P42": "Thống kê & giám sát user và hệ thống",
    "P43": "Audit & nhật ký",
    "P36": "Phân quyền RBAC/ABAC & cấu hình",
    "P19": "Xác thực đăng nhập",
    "P20": "Xác thực đăng nhập",
    "P21": "Xác thực đăng nhập",
    "P22": "Đăng ký & xác minh danh tính",
    "P23": "Đăng ký & xác minh danh tính",
    "P24": "Đăng ký & xác minh danh tính",
    "P25": "Xác thực đăng nhập",
    "P26": "Xác thực đăng nhập",
    "P27": "Xác thực đăng nhập",
    "P44": "Xác thực đăng nhập",
    "P45": "Đăng ký & xác minh danh tính",
    "P46": "Đăng ký & xác minh danh tính",
    "P47": "Đăng ký & xác minh danh tính",
    "P48": "Xác thực đăng nhập",
    "P96": "Khám phá & tìm kiếm",
    "P97": "Khám phá & tìm kiếm",
    "P98": "Hồ sơ loài & phân loại",
    "P99": "Đóng góp quan sát & thực địa",
    "P100": "Hồ sơ loài & phân loại",
    "P101": "Đóng góp quan sát & thực địa",
    "P102": "Hồ sơ loài & phân loại",
    "P103": "Cộng đồng & học tập",
    "P104": "Đóng góp quan sát & thực địa",
    "P105": "Đóng góp quan sát & thực địa",
    "P106": "Đóng góp quan sát & thực địa",
    "P107": "Cộng đồng & học tập",
    "P108": "Cộng đồng & học tập",
    "P109": "Cộng đồng & học tập",
    "P110": "Thông báo & bộ sưu tập",
    "P111": "Thông báo & bộ sưu tập",
    "P112": "Sự kiện & thành tựu",
    "P113": "Cộng đồng & học tập",
    "P114": "Dataset & tải dữ liệu",
    "P115": "Dataset & tải dữ liệu",
    "P116": "Dataset & tải dữ liệu",
    "P117": "Audit & nhật ký",
    "P118": "Siêu dữ liệu, KPI & báo cáo",
    "P119": "Siêu dữ liệu, KPI & báo cáo",
    "P120": "Sinh cảnh, mùa vụ & sách đỏ",
    "P121": "Sinh cảnh, mùa vụ & sách đỏ",
    "P122": "Bản đồ & địa lý",
    "P123": "Thư viện & tài liệu tra cứu",
    "P124": "Thư viện & tài liệu tra cứu",
    "P125": "Hồ sơ loài & phân loại",
    "P126": "Model & AI vận hành",
    "P127": "Thư viện & tài liệu tra cứu",
    "P128": "Cộng đồng & học tập",
    "P129": "Cộng đồng & học tập",
    "P130": "Cộng đồng & học tập",
    "P131": "Kiểm duyệt nội dung",
    "P132": "Siêu dữ liệu, KPI & báo cáo",
    "P133": "Phân quyền RBAC/ABAC & cấu hình",
    "P134": "Hỗ trợ, pháp lý & liên hệ",
    "P135": "Hỗ trợ, pháp lý & liên hệ",
    "P81": "Hồ sơ loài & phân loại",
    "P82": "Hồ sơ loài & phân loại",
    "P83": "Hồ sơ loài & phân loại",
    "P84": "Thư viện & tài liệu tra cứu",
    "P85": "Thư viện & tài liệu tra cứu",
    "P86": "Cộng đồng & học tập",
    "P87": "Hỗ trợ, pháp lý & liên hệ",
    "P88": "Kiểm duyệt nội dung",
    "P89": "Kiểm duyệt nội dung",
    "P90": "Phân quyền RBAC/ABAC & cấu hình",
    "P91": "Audit & nhật ký",
    "P92": "Chất lượng dữ liệu",
    "P93": "Đóng góp quan sát & thực địa",
    "P94": "Hỗ trợ, pháp lý & liên hệ",
    "P95": "Hỗ trợ, pháp lý & liên hệ",
    "S01": "Hỗ trợ, pháp lý & liên hệ",
    "S02": "Hỗ trợ, pháp lý & liên hệ",
    "S03": "Hỗ trợ, pháp lý & liên hệ",
    "S04": "Hỗ trợ, pháp lý & liên hệ",
    "P49": "Hồ sơ loài & phân loại",
    "P50": "Thư viện & tài liệu tra cứu",
    "P51": "Hồ sơ loài & phân loại",
    "P52": "Hồ sơ loài & phân loại",
    "P53": "Chất lượng dữ liệu",
    "P54": "Thư viện & tài liệu tra cứu",
    "P55": "Thư viện & tài liệu tra cứu",
    "P56": "Thư viện & tài liệu tra cứu",
    "P57": "Dataset & tải dữ liệu",
    "P58": "Thư viện & tài liệu tra cứu",
    "P59": "Sự kiện & thành tựu",
    "P60": "Sự kiện & thành tựu",
    "P61": "Sự kiện & thành tựu",
    "P62": "Sự kiện & thành tựu",
    "P63": "Thông báo & bộ sưu tập",
    "P64": "Thông báo & bộ sưu tập",
    "P65": "Đóng góp quan sát & thực địa",
    "P66": "Nhận diện & AI thị giác",
    "P67": "Cộng đồng & học tập",
    "P68": "Dashboard & Portal điều hành",
    "P69": "Viện nghiên cứu & đối tác",
    "P70": "Chat & hỏi đáp AI",
    "P71": "Model & AI vận hành",
    "P72": "API & tích hợp",
    "P73": "Thư viện & tài liệu tra cứu",
    "P74": "Xác thực đăng nhập",
    "P75": "Hồ sơ & cài đặt cá nhân",
    "P76": "Kiểm duyệt nội dung",
    "P77": "Hồ sơ & cài đặt cá nhân",
    "P78": "Phân quyền RBAC/ABAC & cấu hình",
    "P79": "Thống kê & giám sát user và hệ thống",
    "P80": "Hỗ trợ, pháp lý & liên hệ",
    "P136": "Chat & hỏi đáp AI",
    "P137": "Sinh cảnh, mùa vụ & sách đỏ",
    "P138": "Hồ sơ loài & phân loại",
    "P139": "Bản đồ & địa lý",
    "P140": "Hồ sơ loài & phân loại",
    "P141": "Bản đồ & địa lý",
    "P142": "Sinh cảnh, mùa vụ & sách đỏ",
    "P143": "Nhận diện & AI thị giác",
    "P144": "Thư viện & tài liệu tra cứu",
    "P145": "Sự kiện & thành tựu",
    "P146": "Đóng góp quan sát & thực địa",
    "P147": "Cộng đồng & học tập",
    "P148": "Cộng đồng & học tập",
    "P149": "Cộng đồng & học tập",
    "P150": "Cộng đồng & học tập",
    "P151": "Sự kiện & thành tựu",
    "P152": "Cộng đồng & học tập",
    "P153": "Cộng đồng & học tập",
    "P154": "Viện nghiên cứu & đối tác",
    "P155": "Khai phá & kỹ thuật dữ liệu",
    "P156": "Khai phá & kỹ thuật dữ liệu",
    "P157": "Model & AI vận hành",
    "P158": "Model & AI vận hành",
    "P159": "API & tích hợp",
    "P160": "API & tích hợp",
    "P161": "Chất lượng dữ liệu",
    "P162": "Thống kê & giám sát user và hệ thống",
    "P163": "API & tích hợp",
    "P164": "Dashboard & Portal điều hành",
    "P165": "Dataset & tải dữ liệu"
  };
  PAGES.forEach(function (p) {
    p.group = PAGE_GROUP_OVERRIDES[p.code] || 'Khám phá & tìm kiếm';
    p.superGroup = GROUP_TREE[1].groups.indexOf(p.group) !== -1 ? 'Hệ thống' : 'Người dùng';
  });

  // BẢNG 2: Roles (5 vai trò chuẩn)
  var ROLES = [
    {
      id: 'guest',
      level: 0,
      roleGroup: 'USER',
      roleSubGroup: 'Người dùng công cộng',
      actorType: 'người',
      name: 'Khách (Công chúng)',
      shortName: 'Khách',
      badge: 'PUBLIC · BR-02',
      description: 'Chỉ xem nội dung đã duyệt công khai; tọa độ loài Sách Đỏ tự động làm mờ lưới 5×5 km.'
    },
    {
      id: 'member',
      level: 1,
      roleGroup: 'USER',
      roleSubGroup: 'Cộng đồng & giáo dục',
      actorType: 'người',
      name: 'Thành viên & CTV thực địa',
      shortName: 'Thành viên',
      badge: 'USE · ĐÓNG GÓP',
      description: 'Được gửi quan sát thực địa, đề xuất chỉnh sửa hồ sơ loài dạng nháp, theo dõi thông báo và xuất dữ liệu cơ bản.'
    },
    {
      id: 'expert',
      level: 2,
      roleGroup: 'USER',
      roleSubGroup: 'Chuyên gia & biên tập',
      actorType: 'người',
      name: 'Chuyên gia kiểm duyệt',
      shortName: 'Chuyên gia',
      badge: '4-EYES · ABAC',
      description: 'Thẩm định khoa học 4 mắt (BR-06), xử lý xung đột lợi ích 24h và xem tọa độ WGS84 gốc trong phạm vi vùng/nhóm loài được giao.'
    },
    {
      id: 'admin',
      level: 3,
      roleGroup: 'USER',
      roleSubGroup: 'Dữ liệu, siêu dữ liệu & an toàn',
      actorType: 'người',
      name: 'Quản trị viên hệ thống',
      shortName: 'Quản trị',
      badge: 'OPS · AUDIT',
      description: 'Vận hành bảng điều khiển viện, kiểm soát AI Quota & chi phí, tra cứu Audit Log bất biến; chưa mở khóa Ma trận RBAC mặc định.'
    },
    {
      id: 'director',
      level: 4,
      roleGroup: 'USER',
      roleSubGroup: 'Điều hành viện nghiên cứu',
      actorType: 'người',
      name: 'Viện trưởng (Toàn quyền)',
      shortName: 'Viện trưởng',
      badge: 'SYSTEM · TOÀN QUYỀN',
      description: 'Chủ thể vận hành tối cao: mở khóa toàn bộ 168 trang và trực tiếp bật/tắt ma trận RolePages + ABAC theo thời gian thực.'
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
      taxonScope: 'Toàn bộ hệ thống (168 trang & RBAC)',
      coordPolicy: 'Toàn quyền truy xuất & cấu hình ẩn tọa độ',
      delegationExpiry: 'Nhiệm kỳ Giai đoạn 1 (2026–2030)',
      coiDeclared: true
    }
  ];

  // Danh sách trang bị chặn mặc định theo từng vai trò (tối ưu bảo trì, sinh ra đủ RolePages)
  var DENIED_BY_ROLE = {
    guest: ['P99', 'P101', 'P114', 'P115', 'P117', 'P118', 'P119', 'P34', 'P35', 'P37', 'P38', 'P39', 'P40', 'P41', 'P42', 'P43', 'P36', 'P60', 'P65', 'P70', 'P72', 'P75', 'P76', 'P77', 'P88', 'P89', 'P90', 'P91', 'P92', 'P93', 'P126', 'P131', 'P132', 'P133', 'P162', 'P163'],
    member: ['P114', 'P115', 'P117', 'P118', 'P119', 'P39', 'P40', 'P41', 'P42', 'P43', 'P36', 'P72', 'P76', 'P88', 'P89', 'P90', 'P92', 'P126', 'P131', 'P132', 'P133', 'P162', 'P163'],
    expert: ['P117', 'P118', 'P119', 'P41', 'P42', 'P43', 'P36', 'P72', 'P76', 'P90', 'P133', 'P162', 'P163'],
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
        var allowed = denied.indexOf(p.code) === -1;
        var isContribPage = (p.code === 'P99' || p.code === 'P101' || p.code === 'P114' || p.code === 'P34' || p.code === 'P35' || p.code === 'P54' || p.code === 'P65' || p.code === 'P93');
        var isReviewPage = (p.code === 'P39' || p.code === 'P40' || p.code === 'P53' || p.code === 'P88' || p.code === 'P89');
        var isAdminPage = (p.code === 'P117' || p.code === 'P118' || p.code === 'P119' || p.code === 'P41' || p.code === 'P42' || p.code === 'P43' || p.code === 'P36' || p.code === 'P72' || p.code === 'P76' || p.code === 'P79' || p.code === 'P90' || p.code === 'P92');
        var isDataPage = (p.code === 'P114' || p.code === 'P115' || p.code === 'P116' || p.code === 'P16' || p.code === 'P17' || p.code === 'P18' || p.code === 'P57' || p.code === 'P73' || p.code === 'P85');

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
    {
      code: 'F_RECORD_BACKBONE',
      pageCode: 'P53',
      title: 'Ghi kết quả đối chiếu Backbone & Chuyển Chi (C17)',
      description: 'Lưu trạng thái đối chiếu GBIF/COL/WFO và thực hiện MoveToGenus kèm kiểm tra 4 mắt.',
      abacRule: 'Chuyên gia trở lên, chống tự duyệt (BR-06)',
      roles: { guest: false, member: false, expert: true, admin: true, director: true }
    },
    {
      code: 'F_UPLOAD_MEDIA',
      pageCode: 'P56',
      title: 'Đăng ký Media sinh học SD-4 (Nháp)',
      description: 'Gửi metadata ảnh giải phẫu, âm thanh hoặc mô hình 3D vào hàng đợi duyệt.',
      abacRule: 'Thành viên trở lên (BR-02: chỉ công khai sau duyệt)',
      roles: { guest: false, member: true, expert: true, admin: true, director: true }
    },
    {
      code: 'F_ISSUE_CERTIFICATE',
      pageCode: 'P60',
      title: 'Cấp / Cấp lại mã chứng nhận KB-CERT',
      description: 'Sinh mã chứng nhận đóng góp và thu hồi mã cũ trong một giao dịch.',
      abacRule: 'Thành viên có tối thiểu 1 đóng góp ĐãDuyệt',
      roles: { guest: false, member: true, expert: true, admin: true, director: true }
    },
    {
      code: 'F_SYNC_NOTEBOOK',
      pageCode: 'P65',
      title: 'Đồng bộ Sổ tay thực địa lên máy chủ (C-08)',
      description: 'Đẩy ghi chú ngoại tuyến lên /api/v1/notebook theo hạn mức 50 bản/ngày.',
      abacRule: 'Mỗi người dùng chỉ thấy bản ghi của chính mình',
      roles: { guest: false, member: true, expert: true, admin: true, director: true }
    },
    {
      code: 'F_ROTATE_JETSON_KEY',
      pageCode: 'P72',
      title: 'Tạo, xoay vòng & thu hồi Jetson API Key',
      description: 'Quản trị khóa kb_live_... (SHA-256 + salt, scope metadata:read, 60 req/phút).',
      abacRule: 'Chỉ Quản trị hệ thống và Viện trưởng',
      roles: { guest: false, member: false, expert: false, admin: true, director: true }
    },
    {
      code: 'F_MODERATE_BAN',
      pageCode: 'P76',
      title: 'Gỡ lệnh chặn IP / Device / API Key',
      description: 'Xử lý hàng đợi rate-limit ban và ghi nhận AuditLog bất biến.',
      abacRule: 'Chỉ Quản trị hệ thống và Viện trưởng',
      roles: { guest: false, member: false, expert: false, admin: true, director: true }
    },
    {
      code: 'F_MANAGE_INFRA',
      pageCode: 'P79',
      title: 'Kiểm tra chẩn đoán hạ tầng & Cache nội bộ',
      description: 'Xem chi tiết cấu hình server .100 PostgreSQL 16, SeaweedFS S3 và RAG Sidecar.',
      abacRule: 'Chỉ Quản trị hệ thống và Viện trưởng',
      roles: { guest: false, member: false, expert: false, admin: true, director: true }
    }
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
    // P04 was merged into P03. Old bookmarks inherit the canonical access policy.
    if (raw.toUpperCase() === 'P04' || /(^|\/)species-360\.html([?#]|$)/i.test(raw)) raw = 'P03';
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
      return { allowed: true, view: true, create: false, edit: false, delete: false, approve: false, exportData: false };
    }
    var perm = RolePages[rid] && RolePages[rid][page.code];
    return perm ? Object.assign({}, perm) : { allowed: false, view: false, create: false, edit: false, delete: false, approve: false, exportData: false };
  }

  function isPageAllowed(roleId, routeOrCode) {
    var page = getPage(routeOrCode);
    if (!page) return true;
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
    var groupedBySuper = {};
    GROUP_TREE.forEach(function (node) {
      groupedBySuper[node.superGroup] = {};
      node.groups.forEach(function (g) { groupedBySuper[node.superGroup][g] = []; });
    });

    allowedPages.forEach(function (p) {
      if (!groupedNav[p.menuGroup]) groupedNav[p.menuGroup] = [];
      groupedNav[p.menuGroup].push(p);
      if (groupedBySuper[p.superGroup] && groupedBySuper[p.superGroup][p.group]) {
        groupedBySuper[p.superGroup][p.group].push(p);
      }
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
      groupedBySuper: groupedBySuper,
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
    GROUP_TREE: GROUP_TREE,
    ROLE_GROUPS: [
      { roleGroup: 'USER', label: 'Nhóm role USER (con người)', subGroups: ['Người dùng công cộng', 'Cộng đồng & giáo dục', 'Chuyên gia & biên tập', 'Điều hành viện nghiên cứu', 'Dữ liệu, siêu dữ liệu & an toàn', 'Đối tác'] },
      { roleGroup: 'SYSTEM', label: 'Nhóm role SYSTEM (máy/hệ thống)', subGroups: ['AI xử lý', 'Tự động hóa vận hành', 'Giám sát & bảo vệ'] }
    ],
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
