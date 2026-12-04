# Quản trị nền tảng

Khu vực `/platform` dành cho đội vận hành AmigoACT. Quy tắc và API nằm ở `amigoact-be/docs/platform-admin.md`; tài liệu này mô tả giao diện.

## Truy cập

- `src/app/(app)/platform/layout.tsx` gọi `getPlatformAccess()` và chuyển người không có quyền nào về `/`.
- Thanh điều hướng (`PlatformSideNav`, `PlatformSectionNav`) lọc mục theo quyền. Trang con còn kiểm tra quyền riêng; backend kiểm tra lại mọi request.
- Nút kiểm duyệt hiện theo trạng thái tổ chức và quyền của người xem, tính bằng `moderationOptions` trong `src/lib/platformView.ts`. Ví dụ: tổ chức chờ xác minh có "Duyệt xác minh" và "Từ chối yêu cầu", tổ chức đã xác minh chỉ có "Gỡ xác minh", tổ chức đã xóa không có nút nào. Thiếu tên pháp lý hoặc mã định danh thì nút "Xác minh" bị khóa kèm lý do.

## Khung trang

- Thanh điều hướng trái hiện vai trò của người xem và số việc đang chờ cạnh "Tổ chức" (hồ sơ chờ xác minh) và "Báo cáo vi phạm" (báo cáo đang mở). `(app)/layout.tsx` chỉ đọc `/platform/stats` khi người xem có quyền nền tảng.
- `LiveRefresh` trong `platform/layout.tsx` nghe `PLATFORM_TOPIC`, nên thao tác của quản trị viên khác tải lại mọi trang `/platform` đang mở.
- Tìm nhanh (`PlatformSearch`): nút ở đầu trang hoặc phím Ctrl K (Cmd K). Kết quả hiện ngay từ ký tự đầu tiên (chờ 150 ms sau phím cuối) cho tổ chức và, nếu có `platform.users.read`, tài khoản; tên các mục điều hướng cũng lọc theo chữ gõ. Mũi tên lên xuống để chọn, Enter để mở.
- Ô tìm kiếm của danh sách tổ chức và người dùng (`LiveSearchInput`) tìm ngay khi gõ: 200 ms sau phím cuối, địa chỉ `?q=` đổi tại chỗ bằng `router.replace` (về trang 1), ô nhập giữ nguyên con trỏ và hiện biểu tượng xoay khi đang tải. Các bộ lọc chọn (trạng thái, loại, ngày) vẫn áp dụng bằng nút.
- Khi đang tải, trang hiện khung giữ chỗ (`Skeleton.tsx`) thay cho chữ "Đang tải". `error.tsx` và `not-found.tsx` riêng cho `/platform`.

## Trang

- `/platform`: hàng "Cần xử lý" (chờ xác minh kèm tuổi hồ sơ cũ nhất, báo cáo đang mở, tổ chức đình chỉ, bị nền tảng ẩn, tài khoản bị khóa), mỗi ô dẫn tới danh sách đã lọc. Ô xu hướng so người dùng, tổ chức, hoạt động mới với kỳ trước (`trendChange`), chọn 7/30/90 ngày qua `?days=`; hai biểu đồ đường theo ngày; dải quy mô bốn con số (không vẽ chung một trục vì khác đơn vị). Cột phải là 8 thao tác mới nhất nếu có `platform.audit.read`.
- `/platform/organizations`: bộ lọc nhanh có số đếm (`OrganizationQuickFilters`), tìm kiếm, nút xuất CSV và "Bộ lọc chi tiết" (trạng thái, pháp lý, hiển thị, loại, khoảng ngày tạo, số dòng mỗi trang 20/50/100). Từ `md` danh sách là bảng (`OrgTable`); bấm tiêu đề cột Tổ chức, Thành viên, Hoạt động, Ngày tạo để sắp xếp (`SortHeader`, `nextSort`: cột mới bắt đầu theo thứ tự tự nhiên, bấm lại thì đảo). Điện thoại giữ dạng dòng xếp chồng.
  - Thao tác hàng loạt (`BulkActions`): thanh này dính ngay dưới đầu trang (`sticky top-16`, nền đặc) nên cuộn xuống bảng vẫn chọn và áp dụng được; thao tác chọn bằng `SelectMenu`. Ai có quyền kiểm duyệt thấy ô chọn ở mỗi dòng (trừ tổ chức đã xóa), nút "Chọn cả trang" và một thanh chọn thao tác (chỉ những thao tác người đó có quyền, `BULK_ACTIONS`). Tối đa 50 tổ chức mỗi lần. Hộp thoại nhắc số tổ chức sẽ đổi; ẩn và đình chỉ cần lý do (có lý do mẫu), đình chỉ phải gõ lại đúng số tổ chức. Sau khi chạy, trang báo số đã xử lý và gom các tổ chức bị bỏ qua theo lý do (`bulkSummary`), lý do đã dịch sang tiếng Việt. Form xếp một cột trên điện thoại, hai cột từ `sm`, một hàng từ `lg`. Link vào chi tiết mang `from=` để nút "Danh sách tổ chức" quay về đúng bộ lọc và trang; `keepParams` chỉ giữ các khóa lọc đã biết.
- `/platform/organizations/[id]`: hồ sơ chia ba phần (pháp lý, hồ sơ, quy mô), ngày xác minh và người xác minh, link tới trang công khai khi tổ chức đang vận hành. Cột phải: `ModerationPanel`, `LegalChecklistCard` (danh sách kiểm tra từ `legal_checklist` của backend, cảnh báo amber khi có báo cáo đang mở) và "Lịch sử kiểm duyệt" (8 dòng nhật ký mới nhất của tổ chức).
  - Hộp thoại kiểm duyệt có lý do mẫu dạng chip, đếm ký tự và báo còn thiếu bao nhiêu ký tự. "Đình chỉ" và "Gỡ xác minh" có nút đỏ; đình chỉ phải gõ lại đường dẫn tổ chức.
- `/platform/admins`: danh sách quản trị viên với vai trò, nguồn cấp, ngày cấp. Ai có `platform.admins.manage` thấy form cấp quyền và, với người khác mình, nút đổi vai trò và thu hồi, cả hai có hộp thoại xác nhận và hiện lỗi. Thu hồi bắt buộc lý do (`PLATFORM_REVOKE_REASONS`); người bị thu hồi, nếu đang ở `/platform`, thấy hộp thoại "Bạn không còn quyền quản trị nền tảng" kèm lý do rồi về trang chủ (`PlatformRevokedNotice`). Quản trị viên bootstrap không có nút, vì quyền của họ đến từ `.env`. Form cấp quyền có "Thời hạn" (không hết hạn, 7, 30, 90 ngày, `expiryFromChoice`). Mỗi dòng hiện lần đăng nhập cuối và ngày hết hạn; còn 7 ngày trở xuống thì chữ màu amber. Cột phải có bảng "Quyền theo vai trò" (`RoleMatrix`, `roleCan`), khớp với seed trong backend.
- `/platform/audit-logs`: tổng hợp 30 ngày (theo cùng bộ lọc tổ chức hoặc người thực hiện), bộ lọc theo loại thao tác và khoảng ngày (`from`, `to` trên đồng hồ của người xem, `to` gồm cả ngày đó), chip bộ lọc tổ chức và người thực hiện có nút bỏ. Mỗi dòng hiện người thực hiện (link lọc theo người đó), người bị tác động, tổ chức (link tới chi tiết) và chi tiết đã dịch bằng `auditDetails`. Lọc thêm theo kết quả (thành công hoặc bị từ chối quyền). Nút CSV tải nhật ký theo đúng bộ lọc.
- `/platform/reports`: hàng đợi báo cáo vi phạm, tab Đang mở (cũ nhất trước), Đã xử lý, Đã bỏ qua, Tất cả; lọc theo loại (tổ chức, bài viết, bình luận, hồ sơ) và theo tổ chức qua `?org_id=`. Link tới đối tượng tính bằng `reportTargetHref`: bình luận mở bài viết chứa nó, hồ sơ mở trang tài khoản trong khu quản trị. Mỗi báo cáo hiện đối tượng (link tới trang kiểm duyệt tổ chức hoặc bài viết), lý do, mô tả, người báo cáo, số báo cáo cùng nội dung. Mỗi báo cáo (trừ báo cáo hồ sơ) hiện chủ nội dung (link tới trang tài khoản trong khu quản trị) và số vi phạm đã xác nhận của họ (`violationsText`, chip vàng khi lớn hơn 0); báo cáo hồ sơ chỉ hiện số vi phạm. Báo cáo đã xử lý hiện biện pháp đã dùng (`REPORT_ACTION_DONE`).
  Ai có `platform.reports.manage` thấy các nút xử lý (`ReportDecisions`) trên báo cáo đang mở:
  - Biện pháp hợp với loại nội dung và quyền của người xem (`reportActionsFor` trong `src/lib/reportActions.ts`): "Ẩn tổ chức", "Đình chỉ tổ chức" (tổ chức), "Ẩn bài viết" (bài viết), "Xóa bình luận" (bình luận), "Khóa tài khoản" (hồ sơ, chỉ `platform.users.suspend`). Mỗi nút mở hộp thoại bắt buộc lý do từ 5 ký tự, có lý do mẫu; nút đỏ cho đình chỉ, xóa và khóa. Nội dung không còn thì không hiện biện pháp nào.
  - "Đã xử lý": chỉ đóng báo cáo, dùng khi đã xử lý ở trang khác.
  - "Bỏ qua": nội dung không vi phạm.
  Mọi nút đều đóng mọi báo cáo đang mở về cùng nội dung, và mỗi người báo cáo nhận thông báo `report_handled`. Server Action `resolveReport(reportId, action, note)` gửi `action` (`none` khi chỉ đóng).
- `/platform/users` và `/platform/users/[id]`: tìm tài khoản theo họ tên, email, số điện thoại; lọc trạng thái; bảng sắp xếp theo tên, lần đăng nhập cuối, ngày tạo. Trang chi tiết hiện hồ sơ, phiên đăng nhập, tổ chức sở hữu hoặc tham gia, và nút khóa (lý do mẫu, gõ lại email để xác nhận) hoặc mở khóa. Người đang có quyền nền tảng không có nút khóa. Khi bị khóa, tab đang mở của người đó hiện ngay hộp thoại "Tài khoản của bạn đã bị khóa" kèm lý do, đếm ngược 5 giây rồi đăng xuất (xem `docs/realtime.md`). Phiên đã bị thu hồi ngay lúc khóa; hộp thoại chỉ để người đó biết lý do. Đình chỉ tổ chức (từng cái hay hàng loạt) cũng vậy: thành viên và chủ tổ chức đang mở trang của tổ chức đó thấy hộp thoại "Tổ chức … đã bị đình chỉ" kèm lý do, 5 giây sau được đưa ra ngoài; quyền vào tổ chức đã mất ngay lúc đình chỉ. Ẩn tổ chức hiện cùng kiểu hộp thoại ("Tổ chức … đã bị ẩn khỏi danh mục công khai") nhưng hết giờ chỉ tự đóng, vì trang tổ chức vẫn mở được.
- `/platform/system`: database (độ trễ, dung lượng, phiên bản), realtime, SMTP, phiên bản ứng dụng và thời gian chạy. Chỉ `platform.system.read`.

## Báo cáo vi phạm từ người dùng

- `ReportButton` (`src/app/_components/ReportButton.tsx`) nằm cuối phần giới thiệu ở trang tổ chức (người đăng nhập, không phải chủ sở hữu), dưới bài viết (người đăng nhập, không sửa được bài), trong hàng nút của bình luận (chữ "Báo cáo", người đăng nhập không sửa được bình luận) và dưới phần nhận diện ở trang hồ sơ công khai (người đăng nhập, không phải chính mình). Hộp thoại chọn một lý do (`REPORT_REASONS`) và mô tả không bắt buộc, gọi Server Action `fileReport`.

## Xuất CSV

- `/platform/organizations/export` và `/platform/audit-logs/export` là Route Handler: gọi backend bằng `authedFetch(..., { raw: true })`, đổi dòng tiêu đề sang tiếng Việt bằng `translateCsvHeader` và trả file tải về. Trình duyệt không gọi backend trực tiếp.
- `csvExport` (`src/lib/platformExport.ts`) dùng chung cho cả xuất CSV của tổ chức; mỗi nơi truyền bảng nhãn cột riêng. Lỗi 401, 403, 404 giữ nguyên mã, 422 thành 400, còn lại 502.

## Nhãn và màu

- "Hoạt động" chỉ số hoạt động (activities). Trạng thái tổ chức dùng "Đang vận hành", "Đình chỉ", "Đã xóa"; tổ chức đã xóa luôn hiện "Đã xóa" dù có bị đình chỉ.
- "Bị nền tảng ẩn" (`platform_hidden`) tách khỏi "Chủ tổ chức không công khai" (`listed_publicly = false`), khớp với bộ lọc `hidden` và `unlisted` của backend.
- Chip dùng màu ngữ nghĩa từ `CHIP_TONES`: đình chỉ màu amber, đã xóa màu đỏ, chờ xác minh màu sky, đã xác minh màu xanh lá, bị nền tảng ẩn màu violet.
- Khi tải dữ liệu lỗi, trang hiện thông báo lỗi thay vì danh sách trống.
