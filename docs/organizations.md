# Tổ chức và thành viên

Tài liệu này mô tả giao diện phần tổ chức. Quy tắc nghiệp vụ và API nằm trong tài liệu của backend, `amigoact-be/docs/organizations.md`.

## Các trang

Địa chỉ trang tổ chức tùy người xem:

- `/organizations` và `/organizations/new` (`src/app/(app)/organizations/`) là của riêng người xem: danh sách tổ chức mình sở hữu và form tạo.
- Chủ sở hữu thấy trang tổ chức của mình ở `/organizations/<slug>/...`. Người khác (thành viên, khách) thấy `/org/<slug>/...`.
- Các trang chỉ có một bản, trong `src/app/(app)/org/[slug]/`. `proxy.ts` hỏi backend `GET /organizations/mine` (`ownsOrganization` trong `src/lib/ownedOrganizations.ts`) rồi theo `orgDecision` (`src/lib/orgRoutes.ts`):
  - chủ sở hữu mở `/org/<slug>/...` thì chuyển hướng sang `/organizations/<slug>/...`;
  - người khác mở `/organizations/<slug>/...` thì chuyển hướng sang `/org/<slug>/...`;
  - chủ sở hữu ở `/organizations/<slug>/...` thì được rewrite nội bộ sang trang `/org/...`, thanh địa chỉ giữ nguyên.
- Chuyển hướng là tạm thời (307), vì kết quả tùy người xem. Query được giữ. Backend lỗi thì coi như không phải chủ sở hữu.
- Link chia sẻ của chủ sở hữu vẫn mở được với người khác, chỉ đổi sang `/org/...`.
- Link biết vai trò thì trỏ thẳng đúng địa chỉ: `OwnedOrganizationCard`, `JoinedOrganizationCard` ở trang "Tổ chức đã tham gia", `OrgNav` và action tạo tổ chức. Link không biết vai trò (thẻ bài viết, danh bạ…) trỏ `/org/...`, chủ sở hữu đi qua một lần chuyển hướng. Code phía trình duyệt dựng đường dẫn `/org/...` thì qua `keepAddress` để giữ địa chỉ chủ sở hữu đang thấy (ví dụ nút quay lại ở `OrgHeaderFrame`).
- Quy tắc trang cần đăng nhập (`protectedPaths.ts`) viết theo `/org/...`. `proxy.ts` đổi địa chỉ chủ sở hữu về `/org/...` bằng `pagePath` trước khi kiểm tra.
- API backend vẫn là `/organizations/{slug}/...`. Chỉ đường dẫn trang của frontend khác.

| Đường dẫn | Nội dung | Ai xem được |
| ---- | ---- | ---- |
| `/organizations` | "Tổ chức của tôi": chỉ liệt kê tổ chức thuộc quyền sở hữu của tài khoản (hai cột từ xl). Không có tìm kiếm hay danh bạ ở đây, việc khám phá tổ chức do trang chủ đảm nhiệm (nút "Khám phá" dẫn tới `/?tab=orgs`). Tổ chức đã xóa không hiện ở đây. Nút "Bản nháp" dẫn tới `/drafts`, nút "Tổ chức đã xóa" (icon thùng rác) dẫn tới `/trash`, trên thanh tiêu đề | Đã đăng nhập |
| `/?tab=orgs` | Tab "Tổ chức" của trang chủ: danh bạ tổ chức công khai, có tìm kiếm và phân trang. Thẻ xếp một cột như bài ở tab "Tất cả". Gọi API với `exclude_owned=true`, nên không lặp lại tổ chức đã sở hữu và mỗi trang vẫn đủ số thẻ (`OrganizationDirectory`). Dưới mỗi thẻ là dải tối đa 4 ảnh vuông lấy từ các bài công khai mới nhất của tổ chức (`post_pictures`) | Mọi người |
| `/organizations/new` | Form tạo tổ chức, hai cột từ xl | Đã đăng nhập |
| `/organizations/joined` | "Tổ chức đã tham gia": các tổ chức người xem là thành viên (không gồm tổ chức sở hữu, vì chúng đã có trang riêng). Biểu đồ thành viên theo tổ chức và loại hình tổ chức ở trên (hai cột từ lg), thẻ tổ chức kèm nhãn vai trò bên dưới (hai cột từ xl). Nút "Tổ chức của tôi" và "Khám phá" trên thanh tiêu đề; vào từ nút "Đã tham gia" ở thanh tiêu đề của `/organizations` | Đã đăng nhập |
| `/org/[slug]` | Tổng quan. Cột chính: giới thiệu, liên hệ và bài ghim (chưa ghim thì bài mới nhất). Cột phụ từ xl: hoạt động gần đây và bộ sưu tập (`OrgHighlights`) | Mọi người |
| `/org/[slug]/posts` | Bảng tin của tổ chức, xem `posts.md` | Mọi người, theo quyền xem |
| `/org/[slug]/members` | Thành viên kèm vai trò, nút gán vai trò (menu hộp chọn) và xóa thành viên (hộp thoại hỏi lý do, `MEMBER_REMOVE_REASONS`; người bị xóa thấy lý do trên trang của tổ chức rồi được đưa ra ngoài). Từ xl hiện hai cột. Hàng thành viên dùng chung `MemberRoles`/`MemberActions` và quyền qua hàm thuần `memberActionRights` (`src/lib/roles.ts`) với hộp thành viên của messenger (`/messages`), xem `docs/chat.md` | Thành viên |
| `/org/[slug]/members/[userId]` | Hồ sơ một thành viên cho người quản lý thành viên (`canReadMemberProfiles`: chủ sở hữu, `members.remove` hoặc `applications.review`): tên, vai trò, ngày tham gia, ba số liệu trong tổ chức (hoạt động, giờ, chứng nhận), liên hệ (email, số điện thoại bấm được), hồ sơ (ngày sinh, giới tính, địa chỉ, giới thiệu, sở thích), và lịch sử tham gia kèm nút xem và tải PDF chứng nhận. Từ xl, lịch sử nằm bên trái và hồ sơ dính bên phải. Tên trong danh sách thành viên mở trang này với người có quyền; trang có hàng tiêu đề ngắn quay về danh sách (`subPageBackHref`). Logic thuần ở `src/lib/memberProfile.ts` | Người quản lý thành viên |
| `/org/[slug]/roles` | Vai trò: danh sách từ cao xuống thấp, sửa quyền và màu, đưa lên hoặc xuống, xóa, và form tạo vai trò mới (cột phải từ xl). Ai không có quyền `roles.*` chỉ xem | Thành viên |
| `/trash` | "Tổ chức đã xóa" của chính mình, có nút khôi phục và xóa vĩnh viễn. Đây là đường dẫn giữ nguyên từ trước, chỉ đổi tên hiển thị. Trang trống hiện "Chưa có tổ chức nào đã xóa". Mục này nằm trong "Tổ chức của tôi", không nằm trong thanh bên | Đã đăng nhập |
| `/org/[slug]/applications` | Duyệt yêu cầu tham gia. Từ xl hiện hai cột | Quyền `applications.review` |
| `/org/[slug]/settings` | Sửa hồ sơ tổ chức. Form hồ sơ chia hai cột từ `xl`, ảnh và quy tắc giờ nằm cạnh nhau bên dưới. Chủ sở hữu còn thấy mục "Đưa tổ chức vào thùng rác" ở cuối, rộng cả hai cột | Ban quản trị (xóa: chủ sở hữu) |

Thanh mục trong header chỉ hiện những trang người xem được phép mở. Backend vẫn là nơi kiểm tra quyền thật.

## Luồng dữ liệu

- `src/lib/organizationApi.ts` đọc dữ liệu trên server. Mỗi nơi đọc phải nằm sau một `<Suspense>`, vì dữ liệu phụ thuộc phiên đăng nhập hoặc tham số đường dẫn.
- `src/app/_actions/organizations.ts` chứa các Server Action. Sau khi thành công, action làm mới toàn bộ layout, vì header, thanh bên và các danh sách đều hiển thị trạng thái thành viên.
- `authedFetch` trong `src/lib/auth.ts` dùng chung cho các action. Khi backend trả 401, hàm này xóa cookie và chuyển về trang đăng nhập.

## Thành phần

- `ActionButton` chạy một Server Action và hiện lỗi ngay cạnh nút. Truyền `confirmLabel` để yêu cầu bấm xác nhận lần hai.
- `MembershipAction` chọn nút theo trạng thái của người xem: tham gia, xin tham gia, rút yêu cầu, rời tổ chức.
- `HeaderSearch`: một ô tìm hoạt động, thành phố và tổ chức ngay khi gõ, cộng nhóm "Trên trang này" trên các trang của thanh bên; điện thoại mở cùng ô trên màn hình riêng. Ở tab "Tổ chức" của trang chủ, Enter mở danh sách tổ chức (`/?tab=orgs&q=`). Chi tiết ở `docs/search.md`.
- `OrganizationForm` dùng cho cả tạo và sửa. Form chia bốn mục: thông tin chung, ảnh, liên hệ, pháp lý. Lúc tạo và lúc sửa đều có đủ các mục. Khi sửa, form điền sẵn giá trị đã lưu. Khi tạo, email và số điện thoại được điền sẵn từ tài khoản qua `contactDefaults`, kèm một dòng nhắc rằng chúng sẽ hiển thị công khai. Đây chỉ là bản sao: sửa được trước khi tạo và không đổi theo tài khoản về sau.
- `PicturePicker` là một ô tải ảnh chung cho logo và ảnh bìa: người dùng kéo thả hoặc chọn nhiều ảnh, mỗi ảnh tải ngay qua `/media/upload`, rồi bấm nút "Logo" hoặc "Ảnh bìa" dưới từng ảnh để chọn vai trò. Lựa chọn đi cùng form dưới dạng `logo_asset_id` và `cover_asset_id`. Logo và ảnh bìa đang dùng hiện kèm nhãn "Logo" hoặc "Ảnh bìa" (`CurrentPictures`), không còn ô "Gỡ": muốn đổi thì bấm "Đổi chỗ logo và ảnh bìa" hoặc chọn một ảnh trong bộ sưu tập. Ảnh tối đa 20 MB, kiểm tra ngay trên trình duyệt.
- `OrganizationLegalFields` là các trường pháp lý. Form không bao giờ gửi `legal_status`, vì trạng thái này do quản trị nền tảng đặt.
- `VerificationRequest` nằm dưới các trường pháp lý khi sửa tổ chức. Khi `none` và đã lưu tên pháp lý cùng mã số thuế hoặc số giấy phép, nút "Gửi yêu cầu xác minh" chuyển sang `pending`; khi `pending` có nút "Rút yêu cầu"; khi `verified` có cảnh báo rằng đổi tên pháp lý, mã số thuế hoặc số giấy phép sẽ đưa tổ chức về chờ xác minh lại. Server Actions ở `src/app/_actions/verification.ts`.
- `OrgHeader` hiển thị logo, ảnh bìa và trạng thái pháp lý. Chỉ trạng thái "Đã xác minh" có màu xanh.
- Ở các trang con của bảng tin (`/posts/{id}`, `/posts/{id}/edit`, `/posts/new`, `/posts/drafts`, `/posts/trash`) và ở trang hoạt động cùng các trang quản lý của nó (`/activities/{id}`, `edit`, `registrations`, `attendance`, `appeals`, `hours`), `OrgHeaderFrame` thay `OrgHeader` bằng một hàng gọn: nút quay lại, logo và tên tổ chức. Nút quay lại là `BackLink` (`src/app/_components/BackLink.tsx`). Nút đưa người xem về đúng trang họ vừa mở trước đó trong tab (`router.back()`, khi `hasEarlierPage` trong `src/lib/back.ts`). Khi tab không có trang trước đó, ví dụ mở thẳng một bài ở tab mới, nút đi tới địa chỉ truyền vào: ở bài viết là bảng tin (riêng trang sửa bài về lại bài đó); ở hoạt động là danh sách hoạt động, trang quản lý về chi tiết hoạt động, và danh sách điểm danh của một phiên về trang điểm danh. Địa chỉ dự phòng này do `subPageBackHref` trong `src/lib/orgBack.ts` chọn. Không có JavaScript thì nút vẫn là liên kết tới địa chỉ đó. Các trang danh sách `/activities`, `/activities/new`, `/activities/drafts`, `/activities/trash` trong tổ chức vẫn dùng banner đầy đủ.
- `SelectMenu` thay cho thẻ `<select>` mặc định ở mọi nơi trong ứng dụng; không dùng `<select>` mới. Menu hiện bằng hiệu ứng mờ dần và trượt nhẹ, tắt khi người dùng bật "giảm chuyển động". Bàn phím: mũi tên lên xuống để chọn (bỏ qua mục bị vô hiệu), Enter hoặc Space để xác nhận, Escape để đóng. Giá trị gửi đi qua một input ẩn có cùng `name`. Mục đang chọn có nền teal nhạt và dấu tích. Hai cách dùng: không điều khiển (`defaultValue`, form được `reset` thì trở về giá trị đó) và điều khiển (`value` cùng `onChange`). Các tùy chọn: `hideLabel` (nhãn chỉ cho trình đọc màn hình, dùng trong thanh công cụ), `icon` (biểu tượng nhỏ trước chữ), `compact` (nút thấp hơn), `group` trên từng mục (tiêu đề nhóm, các mục cùng nhóm đứng cạnh nhau). Menu rộng ít nhất bằng nút, dài hơn thì nới tối đa 22rem. Menu mở lên trên khi bên dưới không đủ chỗ mà bên trên rộng hơn, tính theo khung cuộn gần nhất (thân hộp thoại) hoặc cửa sổ. Phần tính chỉ số và chiều mở, kiểu `SelectOption` và hàm `optionsFrom` nằm ở `src/lib/selectMenu.ts`, có test. Trang server phải lấy `optionsFrom` từ đó: file `SelectMenu.tsx` là client, nên một hàm export từ đó không gọi được từ Server Component.
- Trường bắt buộc có dấu `*` màu teal sau nhãn (`TextField` với `required`). Form có trường bắt buộc hiển thị chú thích "Trường bắt buộc" ở đầu, bằng `RequiredLegend`.

## Ảnh

- Ảnh không đi thẳng từ trình duyệt tới backend. Form gửi file lên Server Action, action chuyển tiếp lên `POST /media` bằng `readPicture` trong `src/lib/pictures.ts`, rồi gửi `logo_asset_id` hoặc `cover_asset_id` cho backend.
- Form chỉ gửi asset ID nên Server Action không còn mang tệp ảnh, và không cần nâng `serverActions.bodySizeLimit`.
- Mục "Tổ chức của tôi" trong thanh bên trái sáng ở mọi địa chỉ bắt đầu bằng `/organizations`, nên sáng ở trang tổ chức của chính mình. Trang `/org/...` của tổ chức người khác không làm mục này sáng (`isActivePath` trong `src/app/_components/navigation.ts`).
- Thẻ "Tổ chức của tôi" (`OwnedOrganizationCard`) hiện ảnh bìa ở trên và logo bên cạnh tên. Chưa có ảnh thì hiện chữ cái đầu của tên tổ chức.
- Form sửa tổ chức có ô "Hiện trong danh sách tổ chức công khai" (`listed_publicly`). Bỏ chọn thì tổ chức không hiện ở tab "Tổ chức" của trang chủ. Form tạo tổ chức không có ô này, và `updateOrganization` gửi `listed_publicly` theo trạng thái ô. Chat không liên quan tới cờ này: nhóm chat chỉ hiện ở `/messages`, và chỉ với thành viên của tổ chức đó.
- Ảnh hiển thị qua `src/app/media/[id]/file/route.ts`. Route này chỉ nhận ID dạng UUIDv7 và chuyển tiếp tới `GET /media/{id}/file` của backend, nên trình duyệt không gọi backend trực tiếp. Ảnh riêng trả về 404.
- `src/lib/pictureRules.ts` chứa các quy tắc dùng chung: định dạng JPEG, PNG hoặc WEBP, dung lượng tối đa 20 MB, và kiểm tra ID.

## Kiểm tra dữ liệu

Trình duyệt kiểm tra trước để phản hồi nhanh, backend kiểm tra lại toàn bộ.

- `src/lib/validation.ts` kiểm tra tên tổ chức và website. Các trường khác dùng lại quy tắc của tài khoản.
- Ô số dùng `TextField` với `numeric="integer"`, `"decimal"` hoặc `"signed-decimal"`: bàn phím điện thoại hiện bàn phím số, và ô chặn ngay ký tự không phải số khi gõ. Trước khi gửi, `isPlainInteger` và `isPlainDecimal` từ chối `1e3`, ` 5`, `0x10`.
- `numberOrNull` chỉ đổi chuỗi số thường thành số. Chuỗi khác được gửi nguyên văn để backend từ chối rõ ràng (`int_type`, `number_invalid`), thay vì bị đọc sai thành một số khác.
- Lỗi sai kiểu số hiện thông báo về khoảng giá trị của trường, nếu có, hoặc câu chung "Chỉ nhập số".
- `src/lib/forms.ts` dịch mã lỗi của backend sang tiếng Việt và gắn lỗi vào đúng trường.
- Khi thêm mã lỗi mới ở backend, hãy thêm bản dịch vào `ERROR_MESSAGES` hoặc `ISSUE_MESSAGES`.

## Bộ sưu tập

`GalleryManager` ở trang cài đặt nhận kéo thả hoặc chọn nhiều tệp, tải lần lượt từng tệp qua `/media/upload` rồi gắn vào tổ chức. Tệp 50 MB vượt giới hạn của Server Action nên phải đi qua route này. Route chỉ nhận yêu cầu cùng origin và token vẫn nằm trong cookie. `/media/[id]/file` chuyển tiếp header `Range` để tua được video. `OrganizationGallery` hiển thị ở trang giới thiệu. Form tạo cũng có `CreateGalleryField`: chọn ảnh hoặc video tải lên trước, mỗi tệp thành một `<input type="hidden" name="gallery_asset_id">`, và action gửi chúng thành `gallery_asset_ids` cùng lúc với logo và ảnh bìa. Khi đang tải lên, nút tạo tổ chức chưa bị chặn, nên người dùng nên đợi xong rồi mới bấm. `PicturePicker` (logo, ảnh bìa) cũng nhận kéo thả nhiều ảnh. Ảnh tải vào `PicturePicker` mà không được chọn làm logo hay ảnh bìa không bị bỏ: mỗi ảnh gửi theo form thành `extra_picture_id` (`PictureInputs`), và action gộp chúng vào bộ sưu tập bằng `galleryIds` trong `src/lib/galleryIds.ts` (bỏ trùng, không bao giờ lấy logo hay ảnh bìa). Khi tạo tổ chức, chúng đi trong `gallery_asset_ids`. Ở trang cài đặt, sau khi lưu thông tin, action gọi `POST /organizations/{slug}/gallery` cho từng ảnh; gọi lại cùng ảnh không thêm lần hai. Bộ sưu tập đầy thì báo `gallery_full`.

Đổi logo và ảnh bìa chỉ cần một cú bấm, không cần tick "Gỡ" rồi lưu. Trong phần Ảnh của trang cài đặt, nút "Đổi chỗ logo và ảnh bìa" (`SwapPictures`) hoán đổi hai ảnh ngay. Mỗi ảnh trong bộ sưu tập có hai nút "Đặt làm logo" và "Đặt làm ảnh bìa" (`GalleryRoleButtons`); nút của vai trò ảnh đang giữ được tô viền xanh. Cả hai gọi action `chooseOrgPictures`, tức `PUT /organizations/{slug}/pictures`. Logo hay ảnh bìa bị thay tự vào bộ sưu tập, nên bấm lại là đổi về được. Mã asset của logo và ảnh bìa hiện tại được đọc từ URL `/media/{id}/file` bằng `assetIdFromUrl`.

Nút xóa một ảnh trong bộ sưu tập mở hộp thoại xác nhận, vì gỡ khỏi bộ sưu tập không hoàn tác được trên giao diện. Tệp vẫn còn trong kho cho đến khi script dọn dẹp chạy, nhưng không có nút nào để đưa lại. Hộp thoại là `ConfirmDialog` trong `src/app/_components/ConfirmDialog.tsx`, dùng thẻ `<dialog>` gốc của trình duyệt. Nút xác nhận màu đỏ, chỉ dùng cho thao tác không hoàn tác được.

## Xóa và khôi phục

Mục "Đưa tổ chức vào thùng rác" nằm ở cuối trang cài đặt, chỉ chủ sở hữu thấy. Code nằm trong `DeleteOrganizationPanel.tsx`. Đây là xóa mềm: backend chỉ đặt `deleted_at`, và chủ sở hữu khôi phục được trong thùng rác. Nhãn không dùng chữ "Xóa" một mình để người dùng không hiểu nhầm là xóa vĩnh viễn.

- Nút chỉ bật sau khi gõ đúng tên tổ chức. Đây là xác nhận trên giao diện. Quyền xóa thật do backend kiểm tra.
- Khi còn hoạt động ở trạng thái `published`, panel hiện số hoạt động còn mở và tắt nút. `open_activity_count` trong chi tiết tổ chức cung cấp con số này. Backend vẫn trả 409 `organization_has_open_activities` nếu có ai bấm được khi dữ liệu đã cũ.
- Nút dùng màu trung tính (`neutralButton` trong `ui.ts`), không dùng đỏ, vì thao tác khôi phục được từ thùng rác. Quy tắc trong `AGENTS.md` chỉ dành màu đỏ cho nút không hoàn tác được, ví dụ xóa ảnh khỏi bộ sưu tập. Trước đây nút này đỏ theo ví dụ "xóa tổ chức" trong quy tắc cũ, nhưng ví dụ đó không đúng sau khi xóa trở thành xóa mềm.
- Sau khi xóa, action chuyển về `/organizations`. Địa chỉ cũ của tổ chức trả về 404, nên không có trang nào để khôi phục từ đó.

Tổ chức đã xóa chỉ hiện ở trang `/trash`, có nút "Tổ chức đã xóa" trên thanh tiêu đề của `/organizations` (icon thùng rác). Tổ chức đã xóa không hiện trong danh sách của `/organizations`, nên trang `/trash` là nơi duy nhất để khôi phục. Mục này không nằm trong thanh bên (`SideNav.tsx`), vì đây là việc của chủ sở hữu chứ không phải điều hướng chung. Khôi phục không nằm trong cài đặt. Thanh dưới trên điện thoại (`MobileNav.tsx`) chưa có mục này.

Xóa vĩnh viễn nằm ngay cạnh nút khôi phục, trên trang `/trash`. `PurgeOrganizationButton.tsx` mở `ConfirmDialog` với ô nhập tên tổ chức. Nút đỏ "Xóa vĩnh viễn" chỉ bật khi tên khớp, và gọi `purgeOrganization` trong `src/app/_actions/organizations.ts`, tức `DELETE /organizations/mine/deleted/{org_id}` ở backend. Backend có thể từ chối với `organization_has_certificates` hoặc `organization_has_pending_hours`. Lỗi được hiện ngay trong hộp thoại, và tổ chức vẫn còn trong thùng rác. Chi tiết quy tắc nằm trong `amigoact-be/docs/organizations.md`, mục "Xóa vĩnh viễn". `DeletedOrganizations.tsx` gọi `getDeletedOrganizations()` và action `restoreOrganization`. Khôi phục có thể bị từ chối với `slug_taken` (đường dẫn cũ đã có người dùng) hoặc `organization_limit_reached` (đã đủ 5 tổ chức). Thông báo nằm trong `src/lib/forms.ts`.

## Phân trang

Mỗi trang có URL riêng dạng `?page=N`, trang đầu không có tham số. `PageLinks` hiện nút trang trước và sau, các số trang (trang đầu, trang cuối, các trang quanh trang hiện tại) và ô nhập để đi tới trang bất kỳ. Số trang tính từ `total` trong phản hồi của backend. Hàm thuần nằm trong `src/lib/pagination.ts`.

## Giới hạn tạo tổ chức

Trường bắt buộc khi tạo và sửa: tên, giới thiệu, email, số điện thoại, thành phố. Dấu `*` có màu đỏ.

Backend quyết định các giới hạn này, form chỉ hiện lỗi đã dịch: cần xác minh email (`email_not_verified`), tối đa 3 lần thử mỗi ngày (`rate_limited`), và sở hữu tối đa 5 tổ chức (`organization_limit_reached`).

## Chưa có

- Ảnh đại diện của người dùng và ảnh bìa của hoạt động. Hai phần này dùng cùng luồng tải ảnh nhưng chưa làm trên giao diện.
