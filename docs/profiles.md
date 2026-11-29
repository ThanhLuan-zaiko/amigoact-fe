# Hồ sơ tình nguyện viên

Trang hồ sơ công khai của một người dùng. Backend mô tả ở `amigoact-be/docs/profiles.md` — đó là nơi quyết định ai thấy được gì; phía web chỉ hiển thị đúng hợp đồng đó.

## Các mảnh

| Mảnh | Đường dẫn / tệp | Ghi chú |
| ---- | ---- | ---- |
| Trang hồ sơ đầy đủ | `/users/[id]` — `src/app/(app)/users/[id]/page.tsx` | Mở cho cả khách như bài viết công khai (`/users/` không nằm trong `protectedPaths.ts`); riêng email chỉ thành viên đăng nhập mới thấy vì backend không trả cho khách. Người lạ hoặc tài khoản ngừng hoạt động thấy `EmptyState` |
| Popup xem nhanh | `ProfilePreviewButton` (`src/app/_components/profiles/`) | Bấm avatar hoặc tên người bình luận mở dialog xem nhanh, tải lười qua Server Action `getProfilePreview`, có nút tới trang đầy đủ |
| Liên kết từ bình luận | `CommentRow` | Ai cũng bấm được avatar/tên để xem nhanh, kể cả khách — hồ sơ công khai giống chính bình luận |

## Hiển thị

- `details_visible` là `false` (chủ tài khoản chọn "Chỉ mình tôi") thì mọi mục chi tiết thay bằng `HiddenProfileNotice`; họ tên và avatar vẫn hiện vì đã công khai trong bình luận.
- `email` chỉ khác null khi chủ tài khoản bật opt-in; `ProfileEmail` tự ẩn khi null nên các màn hình không cần kiểm tra.
- Giờ tình nguyện định dạng bằng `profileHoursText` (`src/lib/profiles.ts`): dấu phẩy thập phân kiểu Việt Nam, bỏ số 0 cuối — "12,5 giờ".
- Tổ chức trong hồ sơ dẫn tới `/org/[slug]`, kèm logo nếu có.
- Mapping snake_case → domain type nằm ở `toPublicProfile` (`src/lib/profiles.ts`), test ở `src/lib/profiles.test.ts`.

## Chỉnh hồ sơ của mình

Form tài khoản (`ProfileForm` tại `/account`) có ba trường hồ sơ công khai:

- **Giới thiệu bản thân** (`bio`, nhiều dòng, tối đa 2000 ký tự);
- **Sở thích & kỹ năng** (`interests`, nhập cách nhau bởi dấu phẩy, tách bằng `parseInterests` — trùng nhau không phân biệt hoa thường chỉ giữ một);
- **Ai xem được hồ sơ** (`profile_visibility`): "Thành viên nền tảng" (`public`, mặc định) hoặc "Chỉ mình tôi" (`private`).
- **Hiện email trên hồ sơ** (`email_visible`): "Không hiện" (mặc định) hoặc "Hiện cho thành viên nền tảng". Khi bật, email hiện ở đầu hồ sơ (và trong popup) dưới dạng liên kết `mailto:` — chị em của hành vi opt-in ở backend.

Chủ tài khoản mở `/users/<id-của-mình>` luôn thấy đầy đủ (`is_self`), kể cả khi đang ẩn — đây là cách kiểm tra hồ sơ của mình trông thế nào.
