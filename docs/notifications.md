# Thông báo

Chuông thông báo nằm trên header, cạnh nút đổi giao diện. Backend mô tả ở `amigoact-be/docs/notifications.md`.

## Chuông

| File | Việc |
| ---- | ---- |
| `src/app/_components/notifications/HeaderBell.tsx` | Server component: đọc phiên và số chưa đọc. Khách không thấy chuông |
| `src/app/_components/notifications/NotificationBell.tsx` | Client: số chưa đọc, socket, mở và đóng bảng |
| `src/app/_components/notifications/NotificationPanel.tsx` | Bảng 20 thông báo mới nhất, cuối bảng có "Xem tất cả" dẫn tới `/notifications` (đóng bảng khi bấm) |
| `src/app/_components/notifications/NotificationRow.tsx` | Một dòng thông báo, dùng chung cho bảng và trang |
| `src/app/_actions/notifications.ts` | Server Action: tải danh sách, đánh dấu đã đọc, lưu cài đặt |
| `src/lib/notifications.ts` | Chữ tiếng Việt cho từng mã, đọc khung socket, cập nhật trạng thái. Có test |
| `src/lib/notificationTypes.ts` | Danh sách mã và nhãn tiếng Việt cho trang cài đặt, hàm đổi "nhận" thành "tắt". Có test khóa danh sách theo backend |
| `src/lib/notificationApi.ts` | Đọc trang thông báo và cài đặt từ backend (chỉ dùng trên server) |

## Trang `/notifications`

- Lịch sử đầy đủ, mới nhất trước, 20 dòng mỗi trang. Bộ lọc "Tất cả" và "Chưa đọc" (`?unread=1`). Trang tiếp theo dùng `?offset=`.
- Bấm một dòng thì đánh dấu đã đọc ngay (`NotificationList`) rồi mở trang liên quan. "Đánh dấu tất cả đã đọc" (`MarkAllReadButton`) tải lại danh sách từ server.
- Trang nghe topic `ME` bằng `LiveRefresh` với các khung `NOTIFICATION_EVENTS`, nên thông báo mới hiện mà không cần tải lại.
- Biểu tượng bánh răng ở tiêu đề mở `/account/notifications`.
- Đăng nhập mới vào được. Trang kiểm tra phiên bằng `requireUser` và nằm trong `protectedPaths.ts`.

## Cài đặt thông báo

- Nằm trong tài khoản, tab "Thông báo" (`/account/notifications`), tải bằng `getNotificationPreferences` và lưu bằng `saveNotificationPreferences`.
- Hai kênh: "Hiện trong chuông thông báo" (`channel_inapp`) và "Gửi email" (`channel_email`). Email chỉ gửi tới địa chỉ đã xác minh.
- Mỗi loại là một ô "receive" (giá trị là mã loại). Ô được tích thì loại đó không nằm trong `muted_types`. Backend ghi đè toàn bộ cài đặt, nên form luôn gửi cả ba trường.
- Ô đặt tên là `channel_*` chứ không phải `email`, vì kiểm tra chung của form coi trường `email` là địa chỉ email.

- Có thông báo chưa đọc thì chuông có viền teal và badge số (`99+` khi lớn hơn 99).
- Thông báo mới tới thì chuông rung khoảng 2,4 giây (tắt khi hệ thống bật giảm chuyển động) và trình đọc màn hình đọc nội dung qua `aria-live`.
- Đồng thời hiện toast giữa đáy màn hình (`NotificationToast`) trong 5 giây: trên điện thoại nằm trên thanh điều hướng dưới, từ `md` cách đáy 1,5rem. Bấm vào mở trang của thông báo và đánh dấu đã đọc; nút X đóng toast. Thông báo mới thay thông báo đang hiện. Toast không hiện khi bảng chuông đang mở.
- Mở bảng chính là hành động đọc: số badge về 0 ngay khi danh sách tải xong, còn lệnh đánh dấu đã đọc gửi lên server khi bảng đóng lại — nhờ vậy khung `read_all` phát lại không xóa tô sáng của các dòng chưa đọc trong lúc đang đọc, nên vẫn nhận ra cái nào mới. Đóng tab trình duyệt mà không đóng bảng thì chưa đánh dấu, lần mở sau sẽ đánh dấu. Chỉ lần tải do mở bảng mới đánh dấu; tải lại nền (nối lại socket, `resync`) thì không, vì người xem chưa nhìn. Bấm một thông báo vẫn đánh dấu đã đọc riêng và mở trang liên quan. Nút dấu tích đánh dấu tất cả đã đọc giữ cho trường hợp thông báo tới lúc bảng đang mở.
- Điện thoại: bảng trải ngang màn hình dưới header. Từ `sm`: bảng rộng 24rem treo dưới chuông.
- Trên điện thoại chỉ hiện chữ "A" của logo, để chuông vừa hàng nút trên header.

## Thời gian thực

Chuông nghe topic của chính người xem (`ME`) trên socket chung, xem `docs/realtime.md`.

| Khung | Việc |
| ---- | ---- |
| `notification.created` | Thêm vào đầu danh sách, tăng số chưa đọc, rung chuông. Cùng mã gửi hai lần chỉ tính một |
| `notification.read` | Đánh dấu đã đọc ở các tab khác |
| `notification.read_all` | Số chưa đọc về 0 ở các tab khác |
| `notification.deleted` | Bỏ khỏi danh sách, giảm số nếu nó chưa đọc. Ví dụ người xin vào rút yêu cầu |

Mỗi lần nối lại, và khi nhận `resync`, chuông tải lại danh sách, nên thông báo tới lúc mất mạng vẫn hiện. Không có địa chỉ socket thì chuông chỉ cập nhật khi mở bảng hoặc tải lại trang.

Các trang tự làm mới (duyệt yêu cầu, thành viên, nút tham gia) không dựa vào thông báo nữa mà nghe tín hiệu riêng, nên vẫn chạy khi người dùng tắt thông báo. Xem bảng "Đang dùng ở đâu" trong `docs/realtime.md`.

## Loại thông báo

| Mã | Chữ hiển thị | Mở trang |
| ---- | ---- | ---- |
| `membership_requested` | "{tên} xin vào {tổ chức}", kèm lý do | `/org/{slug}/applications` |
| `membership_approved`, `membership_rejected` | Kết quả yêu cầu vào tổ chức | `/org/{slug}` |
| `registration_*`, `activity_cancelled`, `appeal_*` | Kết quả đăng ký, hủy hoạt động, khiếu nại | `/org/{slug}/activities/{id}`; thông báo cũ không có `organization_slug` vẫn giữ `/activities/{id}` và proxy chuyển hướng |
| `member_joined` | "{tên} đã tham gia {tổ chức}" | `/org/{slug}/members` |
| `member_left` | "{tên} đã rời {tổ chức}" | `/org/{slug}/members` |
| `membership_removed` | "Bạn đã bị xóa khỏi {tổ chức}" | `/org/{slug}` |
| `hours_awarded` | Số giờ được ghi | `/hours` |
| `certificate_issued`, `certificate_revoked` | Chứng nhận được cấp hoặc thu hồi, kèm lý do | `/certificates` |
| `platform_role_expiring` | Vai trò quản trị nền tảng có thời hạn sắp hết, kèm số ngày còn lại | `/platform` |
| `report_handled` | "Báo cáo của bạn về {bài viết "…"} đã được xử lý" (kèm lời cảm ơn) hoặc "… đã được xem xét" khi bị bỏ qua (kèm "chưa thấy nội dung này vi phạm"). Không có ghi chú hay biện pháp của kiểm duyệt viên | Không mở trang nào |

Chữ của các thông báo từ quản trị nền tảng (tổ chức bị xác minh, đình chỉ, ẩn; vai trò sắp hết hạn; kết quả báo cáo) nằm ở `src/lib/platformNotices.ts`, phần còn lại ở `src/lib/notifications.ts`; hai file dùng chung `src/lib/notificationFields.ts`.

Mã lạ hiện "Bạn có thông báo mới", để backend mới hơn không làm hỏng chuông.

## Chưa có

- Thông báo của trình duyệt khi tab đóng (Web Push).