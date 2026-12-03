# Tìm kiếm trên header

Một ô tìm duy nhất trên header tìm **hoạt động, thành phố và tổ chức**. Ô nằm trên header từ `md`; dưới `md` (điện thoại) nút kính lúp mở cùng ô đó trên một màn hình riêng, phủ lên trang và thanh dưới. Trang chủ không còn ô tìm riêng trong tab "Tất cả" (hoạt động) hay tab "Tổ chức".

## Tìm khi gõ

- Gõ một ký tự là đủ. Tìm chạy 200 ms sau phím cuối (`QUICK_SEARCH_DELAY_MS`), như `LiveSearchInput`. Câu trả lời đến muộn hơn chữ đang gõ thì bị bỏ, nên danh sách luôn khớp với ô (`useQuickSearch`).
- Server Action `quickSearch(words, pathname)` (`src/app/_actions/search.ts`) gọi song song:
  - `GET /activities?q=` (20 hoạt động công khai, khớp tên hoặc thành phố), 5 hoạt động đầu được liệt kê;
  - `GET /organizations?q=` (5 tổ chức trong danh bạ công khai);
  - dữ liệu riêng của trang đang mở, nếu đó là một trang của thanh bên (xem dưới).
  Một danh sách lỗi thì về rỗng kèm `failed`, các danh sách khác vẫn hiện.
- Thành phố: lấy từ các hoạt động tìm được, những thành phố chứa từ khóa (không phân biệt dấu, `foldText`), nhiều hoạt động nhất lên trước, tối đa 3. Bấm vào mở `/?tab=activities&q=<thành phố>`.

## Thứ tự danh sách

1. **Trên trang này** (chỉ trên trang của thanh bên, khi đã đăng nhập).
2. Thành phố.
3. Hoạt động: tên, tổ chức · thành phố (hoặc "Trực tuyến").
4. Tổ chức: logo hoặc chữ cái đầu, số thành viên.
5. "Xem tất cả hoạt động cho “…”" (`/?tab=activities&q=`) và "Xem tất cả tổ chức cho “…”" (`/?tab=orgs&q=`).

Logic thuần nằm ở `src/lib/quickSearch.ts` và `src/lib/pageSearch.ts` (có test), chép nguyên sang app mobile.

## Trên trang này

`pageScope(pathname)` nhận ra trang của thanh bên; trang chủ và các trang khác không có nhóm này. Mỗi trang tìm trong dữ liệu của chính người xem, tối đa 5 dòng, không phân biệt dấu:

| Trang | Tìm trong | Mở |
| ---- | ---- | ---- |
| `/activities` | đăng ký của tôi: tên hoạt động, tổ chức, địa điểm, ca | trang hoạt động |
| `/hours` | sổ giờ: tên hoạt động, tổ chức, ghi chú, kỳ | trang hoạt động, hoặc `/hours` cho dòng điều chỉnh |
| `/certificates` | chứng nhận: tên hoạt động, tổ chức, số hiệu | trang xác minh `/certificates/verify/<số hiệu>` |
| `/organizations` | tổ chức tôi làm chủ: tên, mô tả | `/organizations/<slug>` |
| `/organizations/joined` | tổ chức tôi đang là thành viên | `/org/<slug>` |
| `/messages` | cuộc trò chuyện: tên phòng, tên tổ chức | `/messages?room=<id>` |
| `/account/...` | các mục tài khoản theo tên và nội dung (ví dụ "mật khẩu" ra Bảo mật) | trang mục đó |

Dòng của nhóm này giữ icon và màu của trang đó trên thanh bên.

## Bàn phím và Enter

- Mũi tên lên/xuống đi qua các dòng (`moveHighlight`), Escape đóng danh sách (hoặc màn hình tìm trên điện thoại).
- Enter mở dòng đang chọn. Không chọn dòng nào thì Enter mở danh sách đầy đủ: ở tab "Tổ chức" của trang chủ là `/?tab=orgs&q=`, mọi chỗ khác là `/?tab=activities&q=` (`submitHref`).
- Trên tab "Tất cả" (hoạt động) hoặc "Tổ chức" của trang chủ, ô hiện sẵn từ khóa đang tìm ở đó. Link cũ chỉ có `?city=` được đọc như từ khóa.
- Ô là `combobox` với `aria-activedescendant`; danh sách là `listbox`, mỗi dòng là `option`.
