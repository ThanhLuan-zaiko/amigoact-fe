# Quản trị nền tảng

Khu vực `/platform` dành cho đội vận hành AmigoACT. Quy tắc và API nằm ở `amigoact-be/docs/platform-admin.md`; tài liệu này mô tả giao diện.

## Truy cập

- `src/app/(app)/platform/layout.tsx` gọi `getPlatformAccess()` và chuyển người không có quyền nào về `/`.
- Thanh điều hướng (`PlatformSideNav`, `PlatformSectionNav`) lọc mục theo quyền. Trang con còn kiểm tra quyền riêng; backend kiểm tra lại mọi request.
- Nút kiểm duyệt hiện theo trạng thái tổ chức và quyền của người xem, tính bằng `moderationOptions` trong `src/lib/platformView.ts`. Ví dụ: tổ chức chờ xác minh có "Duyệt xác minh" và "Từ chối yêu cầu", tổ chức đã xác minh chỉ có "Gỡ xác minh", tổ chức đã xóa không có nút nào. Thiếu tên pháp lý hoặc mã định danh thì nút "Xác minh" bị khóa kèm lý do.

## Trang

- `/platform`: bốn ô "Cần xử lý" (chờ xác minh, đình chỉ, bị nền tảng ẩn, đã xác minh), mỗi ô là link tới danh sách đã lọc; biểu đồ trạng thái và quy mô.
- `/platform/organizations`: bộ lọc nhanh có số đếm (`OrganizationQuickFilters`), tìm kiếm và ba bộ lọc chi tiết. Form xếp một cột trên điện thoại, hai cột từ `sm`, một hàng từ `lg`. Link vào chi tiết mang `from=` để nút "Danh sách tổ chức" quay về đúng bộ lọc và trang; `keepParams` chỉ giữ các khóa lọc đã biết.
- `/platform/organizations/[id]`: hồ sơ chia ba phần (pháp lý, hồ sơ, quy mô), ngày xác minh và người xác minh, link tới trang công khai khi tổ chức đang vận hành, và `ModerationPanel`.
- `/platform/admins`: danh sách quản trị viên với vai trò, nguồn cấp, ngày cấp. Ai có `platform.admins.manage` thấy form cấp quyền và, với người khác mình, nút đổi vai trò và thu hồi, cả hai có hộp thoại xác nhận và hiện lỗi. Quản trị viên bootstrap không có nút, vì quyền của họ đến từ `.env`.
- `/platform/audit-logs`: tổng hợp 30 ngày (theo cùng bộ lọc tổ chức hoặc người thực hiện), bộ lọc theo loại thao tác và khoảng ngày (`from`, `to` trên đồng hồ của người xem, `to` gồm cả ngày đó), chip bộ lọc tổ chức và người thực hiện có nút bỏ. Mỗi dòng hiện người thực hiện (link lọc theo người đó), người bị tác động, tổ chức (link tới chi tiết) và chi tiết đã dịch bằng `auditDetails`.

## Nhãn và màu

- "Hoạt động" chỉ số hoạt động (activities). Trạng thái tổ chức dùng "Đang vận hành", "Đình chỉ", "Đã xóa"; tổ chức đã xóa luôn hiện "Đã xóa" dù có bị đình chỉ.
- "Bị nền tảng ẩn" (`platform_hidden`) tách khỏi "Chủ tổ chức không công khai" (`listed_publicly = false`), khớp với bộ lọc `hidden` và `unlisted` của backend.
- Chip dùng màu ngữ nghĩa từ `CHIP_TONES`: đình chỉ màu amber, đã xóa màu đỏ, chờ xác minh màu sky, đã xác minh màu xanh lá, bị nền tảng ẩn màu violet.
- Khi tải dữ liệu lỗi, trang hiện thông báo lỗi thay vì danh sách trống.
